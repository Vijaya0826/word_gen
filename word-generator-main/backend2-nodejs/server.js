require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const admin = require('firebase-admin');
const { SignUp, Login, Token } = require('./models');
const { wordgenerator, quiz_generator } = require('./wordGen');

// Initialize Firebase with proper handling of environment variables
function initializeFirebase() {
    try {
        if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
            throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is not set');
        }

        // Parse the Firebase service account JSON
        let serviceAccount;
        try {
            serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        } catch (parseError) {
            console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', parseError.message);
            throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT JSON format');
        }

        // Fix private key formatting if newlines are escaped
        if (serviceAccount.private_key) {
            // Replace escaped newlines with actual newlines
            serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
        }

        // Initialize Firebase Admin
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });

        console.log('Firebase initialized successfully');
        return admin.firestore();
    } catch (error) {
        console.error('Firebase initialization failed:', error.message);
        throw error;
    }
}

const db = initializeFirebase();
const app = express();

// Middleware
app.use(cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["*"]
}));
app.use(express.json());

// Constants
const SECRET_KEY = process.env.JWT_SECRET;
const ALGORITHM = 'HS256';

// Utility functions
function hashPassword(password) {
    return bcrypt.hashSync(password, 10);
}

function verifyPassword(userEnteredPassword, hashedPassword) {
    return bcrypt.compareSync(userEnteredPassword, hashedPassword);
}

function createAccessToken(data) {
    const userDetailsCopy = { ...data };
    return jwt.sign(userDetailsCopy, SECRET_KEY, { algorithm: ALGORITHM });
}

// Authentication middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ detail: "Token is required" });
    }

    try {
        const payload = jwt.verify(token, SECRET_KEY, { algorithms: [ALGORITHM] });
        const userId = payload.user_id;
        const jobTitle = payload.job_title;

        if (!userId) {
            return res.status(401).json({ detail: "Invalid token" });
        }

        req.user = { user_id: userId, job_title: jobTitle };
        next();
    } catch (error) {
        return res.status(401).json({ detail: "Token verification failed" });
    }
}

// Routes
app.get("/", (req, res) => {
    res.json("welcome");
});

app.post("/signup", async (req, res) => {
    try {
        const user = new SignUp(req.body);
        const validationErrors = user.validate();
        
        if (validationErrors.length > 0) {
            return res.status(400).json({ detail: validationErrors.join(', ') });
        }

        const userRef = db.collection('users');
        const existingUser = await userRef
            .where('email', '==', user.email.trim().toLowerCase())
            .get();

        if (!existingUser.empty) {
            return res.status(400).json({ detail: "Email already registered" });
        }

        const userId = uuidv4();
        const userDetails = {
            user_id: userId,
            email: user.email.trim().toLowerCase(),
            password: hashPassword(user.password),
            job_title: user.job_title,
            created_at: new Date().toISOString()
        };

        await userRef.add(userDetails);
        res.json({ message: "User created successfully" });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ detail: error.message });
    }
});

app.post("/login", async (req, res) => {
    try {
        const login = new Login(req.body);
        const validationErrors = login.validate();
        
        if (validationErrors.length > 0) {
            return res.status(400).json({ detail: validationErrors.join(', ') });
        }

        const userRef = db.collection('users');
        const userExist = await userRef
            .where('email', '==', login.email.trim().toLowerCase())
            .get();

        if (userExist.empty) {
            return res.status(400).json({ detail: "Invalid credentials" });
        }

        const userDoc = userExist.docs[0].data();
        
        if (!verifyPassword(login.password, userDoc.password)) {
            return res.status(400).json({ detail: "Invalid password" });
        }

        const data = {
            sub: login.email,
            user_id: userDoc.user_id,
            job_title: userDoc.job_title
        };

        const accessToken = createAccessToken(data);
        res.json({ access_token: accessToken, token_type: "bearer" });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ detail: error.message });
    }
});

app.get("/generate-data", authenticateToken, async (req, res) => {
    try {
        const userRef = db.collection('words_generation_info');
        const userId = req.user.user_id;
        const jobTitle = req.user.job_title;
        
        const today = new Date();
        const formattedDate = today.toLocaleDateString('en-GB').split('/').join('-'); // DD-MM-YYYY format
        
        const userDoc = await userRef
            .where('user_id', '==', userId)
            .where('words_generated_on', '==', formattedDate)
            .get();

        let aiResponse = null;

        if (userDoc.empty) {
            try {
                const aiResponseStr = await wordgenerator(jobTitle);
                
                try {
                    aiResponse = JSON.parse(aiResponseStr);
                } catch (parseError) {
                    return res.status(500).json({ 
                        detail: `AI response is not valid JSON: ${parseError.message}` 
                    });
                }

                const generationDetails = {
                    user_id: userId,
                    word_object: aiResponse,
                    words_generated_on: formattedDate
                };

                await userRef.add(generationDetails);
            } catch (error) {
                console.error('Generation error:', error);
                return res.status(500).json({ 
                    detail: `Error generating or saving data: ${error.message}` 
                });
            }
        } else {
            // If user_doc exists, get the word_object from the document
            const userRecords = userDoc.docs[0].data();
            aiResponse = userRecords.word_object;
        }

        res.json(aiResponse);
    } catch (error) {
        console.error('Generate data error:', error);
        res.status(500).json({ detail: error.message });
    }
});

app.get("/get-data", authenticateToken, async (req, res) => {
    try {
        const userRef = db.collection('words_generation_info');
        const userId = req.user.user_id;
        
        const today = new Date();
        const formattedDate = today.toLocaleDateString('en-GB').split('/').join('-'); // DD-MM-YYYY format
        
        const userDoc = await userRef
            .where('user_id', '==', userId)
            .where('words_generated_on', '==', formattedDate)
            .get();

        if (!userDoc.empty) {
            const userRecords = userDoc.docs[0].data();
            console.log(userRecords);
            return res.json(userRecords.word_object);
        }

        res.status(404).json({ detail: "No data found for today" });
    } catch (error) {
        console.error('Get data error:', error);
        res.status(500).json({ detail: error.message });
    }
});

app.get("/get-history", authenticateToken, async (req, res) => {
    try {
        const historyRef = db.collection('words_generation_info');
        const userId = req.user.user_id;
        
        // Get all documents for the user
        const docs = await historyRef
            .where('user_id', '==', userId)
            .get();

        let history = [];
        docs.forEach(doc => {
            const docData = doc.data();
            history.push(docData);
        });

        // Sort by words_generated_on in descending order (most recent first)
        history.sort((a, b) => {
            const dateA = a.words_generated_on || '';
            const dateB = b.words_generated_on || '';
            return dateB.localeCompare(dateA);
        });

        res.json(history);
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ detail: error.message });
    }
});

app.get("/quiz", authenticateToken, async (req, res) => {
    try {
        const userRef = db.collection('words_generation_info');
        const userId = req.user.user_id;
        
        const today = new Date();
        const formattedDate = today.toLocaleDateString('en-GB').split('/').join('-'); // DD-MM-YYYY format
        
        const userDoc = await userRef
            .where('user_id', '==', userId)
            .where('words_generated_on', '==', formattedDate)
            .get();

        if (!userDoc.empty) {
            const userRecords = userDoc.docs[0].data();
            console.log(userRecords);
            const quizData = userRecords.word_object;
            
            try {
                const result = await quiz_generator(quizData);
                const parsedResult = JSON.parse(result);
                return res.json(parsedResult);
            } catch (parseError) {
                return res.status(500).json({ 
                    detail: `Invalid JSON response from quiz generator: ${parseError.message}` 
                });
            }
        }

        res.json([]);
    } catch (error) {
        console.error('Quiz error:', error);
        res.status(500).json({ detail: error.message });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
