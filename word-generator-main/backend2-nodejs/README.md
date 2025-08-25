# Word Generator Backend - Node.js Version

This is the Node.js/Express.js version of the Word Generator backend, converted from the original FastAPI implementation.

## Features

- User authentication (signup/login) with JWT tokens
- Word and phrase generation based on job title using AI
- Daily word generation tracking
- Quiz generation from generated words
- User history tracking
- Firebase Firestore integration for data storage

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase project with Firestore database
- Groq API key for AI integration

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory with the following variables:

```env
GROQ_API_KEY=your_groq_api_key_here
JWT_SECRET=your_jwt_secret_here
PORT=3000
```

### 3. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore database
3. Generate a service account key:
   - Go to Project Settings → Service accounts
   - Click "Generate new private key"
   - Save the downloaded JSON file as `firebaseKey.json` in the project root

### 4. Database Collections

The application will automatically create the following collections in Firestore:
- `users` - Stores user information
- `words_generation_info` - Stores generated words and user history

## Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on port 3000 (or the port specified in your .env file).

## API Endpoints

### Authentication

- `POST /signup` - User registration
- `POST /login` - User login

### Word Generation

- `GET /generate-data` - Generate new words/phrases for the day (requires authentication)
- `GET /get-data` - Get today's generated words (requires authentication)

### Quiz

- `GET /quiz` - Generate quiz from today's words (requires authentication)

### History

- `GET /get-history` - Get user's word generation history (requires authentication)

### Health Check

- `GET /` - Basic health check endpoint

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Data Models

### User
```javascript
{
  user_id: string,
  email: string,
  password: string (hashed),
  job_title: string,
  created_at: string (ISO date)
}
```

### Word Generation Info
```javascript
{
  user_id: string,
  word_object: array,
  words_generated_on: string (DD-MM-YYYY format)
}
```

## Differences from FastAPI Version

1. **Framework**: Uses Express.js instead of FastAPI
2. **Language**: JavaScript/Node.js instead of Python
3. **Packages**: 
   - `bcryptjs` instead of `bcrypt`
   - `jsonwebtoken` instead of `python-jose`
   - `firebase-admin` (same)
   - LangChain packages for Node.js instead of Python
4. **Validation**: Custom validation classes instead of Pydantic
5. **Middleware**: Express middleware instead of FastAPI dependencies
6. **Date Handling**: JavaScript Date objects instead of Python datetime

## Error Handling

The API returns consistent error responses:

```javascript
{
  "detail": "Error message describing the issue"
}
```

Common HTTP status codes:
- 200: Success
- 400: Bad Request (validation errors, invalid credentials)
- 401: Unauthorized (invalid/missing token)
- 404: Not Found
- 500: Internal Server Error

## Development Notes

- The application uses Firebase Firestore as the database
- AI integration is done via Groq API using LangChain
- Password hashing uses bcryptjs
- JWT tokens are used for authentication
- CORS is configured to allow all origins (configure appropriately for production)

## Troubleshooting

1. **Firebase Connection Issues**: Ensure `firebaseKey.json` is properly configured and has necessary permissions
2. **Groq API Issues**: Verify your API key is valid and has sufficient credits
3. **Port Already in Use**: Change the PORT in your .env file or stop the process using the port
4. **Module Not Found**: Run `npm install` to ensure all dependencies are installed

## License

ISC
