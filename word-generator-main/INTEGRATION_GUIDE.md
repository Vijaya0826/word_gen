# Frontend-Backend Integration Guide

This guide will help you integrate the React frontend with the Node.js backend for the Word Generator application.

## 🏗️ Project Structure

```
word-generator-main/
├── frontend/                    # React Frontend (Vite + TypeScript)
│   └── Word_Generator/
│       ├── src/
│       │   ├── lib/api.ts      # API configuration (UPDATED to port 3000)
│       │   └── components/     # React components
│       └── package.json
├── backend2-nodejs/            # Node.js Backend (Express.js)
│   ├── server.js              # Main server file
│   ├── models.js              # Data validation
│   ├── wordGen.js             # AI generation logic
│   ├── package.json
│   └── .env                   # Environment variables
├── integrate.bat              # Windows integration script
├── integrate.sh               # Linux/Mac integration script
└── INTEGRATION_GUIDE.md       # This guide
```

## ✅ Integration Status

### ✅ Completed Tasks:
1. **Backend Conversion**: FastAPI → Node.js/Express.js
2. **API Configuration**: Frontend updated to connect to port 3000
3. **Dependencies**: All Node.js packages configured
4. **Authentication**: JWT auth system converted
5. **Database**: Firebase Firestore integration maintained
6. **AI Integration**: LangChain + Groq API configured

### 🔧 Configuration Changes Made:

#### Frontend (`frontend/Word_Generator/src/lib/api.ts`)
- **Before**: `const API_BASE_URL = "http://localhost:8000";`
- **After**: `const API_BASE_URL = "http://localhost:3000";`

#### Backend (`backend2-nodejs/`)
- Complete Express.js server with all FastAPI endpoints
- JWT authentication middleware
- Firebase Firestore integration
- LangChain AI integration with Groq

## 🚀 Quick Start Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase project with Firestore database
- Groq API key

### Step 1: Setup Backend
```bash
cd backend2-nodejs

# Install dependencies
npm install

# Configure environment
# 1. Update .env with your actual API keys
# 2. Add firebaseKey.json (Firebase service account key)

# Start backend server
npm run dev
```

### Step 2: Setup Frontend
```bash
cd frontend/Word_Generator

# Install dependencies
npm install

# Start frontend server
npm run dev
```

### Step 3: Access the Application
- **Backend API**: http://localhost:3000
- **Frontend**: http://localhost:5173 (check terminal for actual Vite port)

## 📋 Manual Integration Steps

### 1. Backend Setup
```bash
# Navigate to backend directory
cd word-generator-main/backend2-nodejs

# Install Node.js dependencies
npm install

# Create environment file if not exists
if not exist .env (
    echo GROQ_API_KEY=your_groq_api_key_here > .env
    echo JWT_SECRET=your_jwt_secret_here >> .env
    echo PORT=3000 >> .env
)

# Add Firebase service account key
# Download from: Firebase Console → Project Settings → Service Accounts
# Save as: firebaseKey.json
```

### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd word-generator-main/frontend/Word_Generator

# Install Node.js dependencies
npm install

# Verify API configuration (should point to port 3000)
type src\lib\api.ts | findstr "API_BASE_URL"
```

### 3. Start Both Servers

#### Option A: Separate Terminals
**Terminal 1 (Backend):**
```bash
cd word-generator-main/backend2-nodejs
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd word-generator-main/frontend/Word_Generator
npm run dev
```

#### Option B: Use Generated Scripts
```bash
# Development mode (both servers with auto-reload)
cd word-generator-main
dev-start.bat

# Production mode
cd word-generator-main
start-app.bat
```

## 🔍 Configuration Verification

### Backend Configuration
- ✅ **Port**: 3000 (configurable in .env)
- ✅ **Database**: Firebase Firestore
- ✅ **AI Service**: Groq API via LangChain
- ✅ **Authentication**: JWT tokens

### Frontend Configuration
- ✅ **API Base URL**: http://localhost:3000
- ✅ **Authentication**: Bearer token in headers
- ✅ **CORS**: Enabled for all origins

## 🧪 Testing the Integration

### 1. Health Check
```bash
# Test backend
curl http://localhost:3000/
# Expected: "welcome"

# Test frontend
# Open browser to http://localhost:5173
```

### 2. Authentication Flow
1. **Signup**: POST `/signup`
2. **Login**: POST `/login` → returns JWT token
3. **Protected Routes**: All other endpoints require Bearer token

### 3. Core Features
- **Word Generation**: GET `/generate-data`
- **Data Retrieval**: GET `/get-data`
- **Quiz Generation**: GET `/quiz`
- **User History**: GET `/get-history`

## 🛠️ Troubleshooting

### Common Issues

#### 1. Backend Won't Start
```bash
# Check if port 3000 is available
netstat -an | findstr :3000

# Check Node.js installation
node --version
npm --version
```

#### 2. Frontend Can't Connect to Backend
```bash
# Verify backend is running
curl http://localhost:3000/

# Check API configuration in frontend
type frontend\Word_Generator\src\lib\api.ts | findstr "API_BASE_URL"
```

#### 3. Firebase Connection Issues
```bash
# Verify firebaseKey.json exists
dir backend2-nodejs\firebaseKey.json

# Check Firebase project configuration
# Ensure Firestore is enabled in Firebase Console
```

#### 4. AI Generation Issues
```bash
# Verify GROQ_API_KEY in .env
type backend2-nodejs\.env | findstr "GROQ_API_KEY"

# Test Groq API connection
# Check Groq dashboard for API key validity and credits
```

### Error Messages and Solutions

| Error | Solution |
|-------|----------|
| `ECONNREFUSED 127.0.0.1:3000` | Backend not running. Start backend server first. |
| `401 Unauthorized` | Invalid or missing JWT token. Login again. |
| `500 Internal Server Error` | Check backend logs for specific error details. |
| `Firebase app already initialized` | Restart backend server. |

## 📚 API Documentation

### Authentication Endpoints
- `POST /signup` - User registration
- `POST /login` - User login

### Protected Endpoints (Require JWT Token)
- `GET /generate-data` - Generate new words/phrases
- `GET /get-data` - Get today's generated words
- `GET /quiz` - Generate quiz from words
- `GET /get-history` - Get user history

### Request Format
```javascript
// Authentication header
headers: {
  'Authorization': 'Bearer <your_jwt_token>',
  'Content-Type': 'application/json'
}
```

## 🔄 Development Workflow

### Making Changes
1. **Backend Changes**: Edit files in `backend2-nodejs/`
   - Server auto-restarts with nodemon in dev mode
   
2. **Frontend Changes**: Edit files in `frontend/Word_Generator/src/`
   - React app auto-reloads in dev mode

### Deployment Considerations
- **Backend**: Update `.env` with production values
- **Frontend**: Update `API_BASE_URL` for production backend URL
- **Firebase**: Use production Firebase project
- **CORS**: Restrict origins in production

## 🎯 Next Steps

1. **Immediate**: Run both servers and test basic functionality
2. **Configuration**: Add your actual API keys and Firebase credentials
3. **Testing**: Create account, generate words, take quizzes
4. **Enhancement**: Add error handling, loading states, etc.
5. **Deployment**: Prepare for production deployment

## 📞 Support

If you encounter issues:
1. Check this guide for troubleshooting steps
2. Verify all configuration files
3. Check browser console and terminal logs
4. Ensure all services (Firebase, Groq) are properly configured

---

**🎉 Integration Complete!** Your React frontend is now connected to the Node.js backend with full feature parity to the original FastAPI implementation.
