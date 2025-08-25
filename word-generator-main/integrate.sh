#!/bin/bash

echo "🚀 Integrating Frontend and Backend for Word Generator Application"
echo "============================================================="

# Check if we're in the correct directory
if [ ! -f "integrate.sh" ]; then
    echo "❌ Error: Please run this script from the word-generator-main directory"
    exit 1
fi

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Setup Backend
echo ""
echo "🔧 Setting up Backend..."
cd backend2-nodejs

# Check if .env exists and has proper values
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating template..."
    cat > .env << EOF
GROQ_API_KEY=your_groq_api_key_here
JWT_SECRET=your_jwt_secret_here
PORT=3000
EOF
    echo "✅ .env file created. Please update with your actual values."
else
    echo "✅ .env file exists"
fi

# Check if firebaseKey.json exists
if [ ! -f "firebaseKey.json" ]; then
    echo "⚠️  firebaseKey.json not found."
    echo "   Please download your Firebase service account key and save it as firebaseKey.json"
    echo "   Location: Firebase Console → Project Settings → Service Accounts"
else
    echo "✅ firebaseKey.json found"
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -eq 0 ]; then
        echo "✅ Backend dependencies installed successfully"
    else
        echo "❌ Failed to install backend dependencies"
        exit 1
    fi
else
    echo "✅ Backend dependencies already installed"
fi

cd ..

# Setup Frontend
echo ""
echo "🎨 Setting up Frontend..."
cd frontend/Word_Generator

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -eq 0 ]; then
        echo "✅ Frontend dependencies installed successfully"
    else
        echo "❌ Failed to install frontend dependencies"
        exit 1
    fi
else
    echo "✅ Frontend dependencies already installed"
fi

# Verify API configuration
echo ""
echo "🔗 Verifying API configuration..."
if grep -q "http://localhost:3000" src/lib/api.ts; then
    echo "✅ Frontend is configured to connect to Node.js backend on port 3000"
else
    echo "❌ Frontend API configuration is incorrect"
    exit 1
fi

cd ../..

# Create startup script
echo ""
echo "📝 Creating startup script..."
cat > start-app.sh << 'EOF'
#!/bin/bash

echo "🚀 Starting Word Generator Application"
echo "===================================="

# Start backend in background
echo "🔧 Starting backend server..."
cd backend2-nodejs
npm start &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait a moment for backend to start
sleep 3

# Start frontend in background
echo "🎨 Starting frontend server..."
cd ../frontend/Word_Generator
npm run dev &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

echo ""
echo "✅ Application is starting..."
echo "📝 Backend: http://localhost:3000"
echo "🎨 Frontend: http://localhost:5173 (or similar Vite port)"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ All servers stopped"
    exit 0
}

# Set trap to cleanup on script termination
trap cleanup SIGINT SIGTERM

# Wait for processes
wait
EOF

chmod +x start-app.sh

# Create development startup script
cat > dev-start.sh << 'EOF'
#!/bin/bash

echo "🚀 Starting Word Generator Application (Development Mode)"
echo "======================================================="

# Start backend in background with nodemon
echo "🔧 Starting backend server (development mode)..."
cd backend2-nodejs
npm run dev &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait a moment for backend to start
sleep 3

# Start frontend in background
echo "🎨 Starting frontend server..."
cd ../frontend/Word_Generator
npm run dev &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

echo ""
echo "✅ Application is starting in development mode..."
echo "📝 Backend: http://localhost:3000 (with auto-reload)"
echo "🎨 Frontend: http://localhost:5173 (or similar Vite port)"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ All servers stopped"
    exit 0
}

# Set trap to cleanup on script termination
trap cleanup SIGINT SIGTERM

# Wait for processes
wait
EOF

chmod +x dev-start.sh

echo ""
echo "🎉 Integration Complete!"
echo "======================"
echo ""
echo "📋 Next Steps:"
echo "1. Update backend2-nodejs/.env with your actual GROQ_API_KEY and JWT_SECRET"
echo "2. Add your Firebase service account key as backend2-nodejs/firebaseKey.json"
echo "3. Run './dev-start.sh' to start both servers in development mode"
echo "   or './start-app.sh' for production mode"
echo ""
echo "🌐 URLs:"
echo "• Backend API: http://localhost:3000"
echo "• Frontend: http://localhost:5173 (check terminal for actual Vite port)"
echo ""
echo "📚 Available Commands:"
echo "• ./dev-start.sh - Start both servers in development mode"
echo "• ./start-app.sh - Start both servers in production mode"
echo "• cd backend2-nodejs && npm run dev - Start backend only"
echo "• cd frontend/Word_Generator && npm run dev - Start frontend only"
echo ""
echo "⚠️  Important Notes:"
echo "• Both servers must be running for the application to work"
echo "• The frontend is configured to connect to the backend on port 3000"
echo "• Make sure your Firebase project is properly configured"
echo "• Ensure your GROQ API key is valid and has sufficient credits"
