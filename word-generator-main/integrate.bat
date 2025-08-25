@echo off
echo 🚀 Integrating Frontend and Backend for Word Generator Application
echo ==============================================================

REM Check if we're in the correct directory
if not exist "integrate.bat" (
    echo ❌ Error: Please run this script from the word-generator-main directory
    pause
    exit /b 1
)

REM Check prerequisites
echo 📋 Checking prerequisites...

node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ Node.js and npm are installed

REM Setup Backend
echo.
echo 🔧 Setting up Backend...
cd backend2-nodejs

REM Check if .env exists
if not exist ".env" (
    echo ⚠️  .env file not found. Creating template...
    echo GROQ_API_KEY=your_groq_api_key_here > .env
    echo JWT_SECRET=your_jwt_secret_here >> .env
    echo PORT=3000 >> .env
    echo ✅ .env file created. Please update with your actual values.
) else (
    echo ✅ .env file exists
)

REM Check if firebaseKey.json exists
if not exist "firebaseKey.json" (
    echo ⚠️  firebaseKey.json not found.
    echo    Please download your Firebase service account key and save it as firebaseKey.json
    echo    Location: Firebase Console → Project Settings → Service Accounts
) else (
    echo ✅ firebaseKey.json found
)

REM Install backend dependencies
echo 📦 Installing backend dependencies...
if not exist "node_modules" (
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Failed to install backend dependencies
        pause
        exit /b 1
    )
    echo ✅ Backend dependencies installed successfully
) else (
    echo ✅ Backend dependencies already installed
)

cd ..

REM Setup Frontend
echo.
echo 🎨 Setting up Frontend...
cd frontend/Word_Generator

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
if not exist "node_modules" (
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Failed to install frontend dependencies
        pause
        exit /b 1
    )
    echo ✅ Frontend dependencies installed successfully
) else (
    echo ✅ Frontend dependencies already installed
)

REM Verify API configuration
echo.
echo 🔗 Verifying API configuration...
findstr /C:"http://localhost:3000" src/lib/api.ts >nul
if %errorlevel% equ 0 (
    echo ✅ Frontend is configured to connect to Node.js backend on port 3000
) else (
    echo ❌ Frontend API configuration is incorrect
    pause
    exit /b 1
)

cd ../..

REM Create startup script
echo.
echo 📝 Creating startup script...
echo @echo off > start-app.bat
echo echo 🚀 Starting Word Generator Application >> start-app.bat
echo echo ==================================== >> start-app.bat
echo. >> start-app.bat
echo REM Start backend in background >> start-app.bat
echo echo 🔧 Starting backend server... >> start-app.bat
echo cd backend2-nodejs >> start-app.bat
echo start /B npm start >> start-app.bat
echo echo Backend started in background >> start-app.bat
echo. >> start-app.bat
echo REM Wait for backend to start >> start-app.bat
echo timeout /t 3 /nobreak >nul >> start-app.bat
echo. >> start-app.bat
echo REM Start frontend in background >> start-app.bat
echo echo 🎨 Starting frontend server... >> start-app.bat
echo cd ../frontend/Word_Generator >> start-app.bat
echo start /B npm run dev >> start-app.bat
echo echo Frontend started in background >> start-app.bat
echo. >> start-app.bat
echo echo ✅ Application is starting... >> start-app.bat
echo echo 📝 Backend: http://localhost:3000 >> start-app.bat
echo echo 🎨 Frontend: http://localhost:5173 ^^(or similar Vite port^^) >> start-app.bat
echo echo. >> start-app.bat
echo echo Close this window to keep servers running, or press any key to stop... >> start-app.bat
echo pause >nul >> start-app.bat
echo. >> start-app.bat
echo REM Stop servers >> start-app.bat
echo echo 🛑 Stopping servers... >> start-app.bat
echo taskkill /F /IM node.exe >nul 2>&1 >> start-app.bat
echo echo ✅ All servers stopped >> start-app.bat

REM Create development startup script
echo @echo off > dev-start.bat
echo echo 🚀 Starting Word Generator Application ^(Development Mode^) >> dev-start.bat
echo echo ======================================================= >> dev-start.bat
echo. >> dev-start.bat
echo REM Start backend in background with nodemon >> dev-start.bat
echo echo 🔧 Starting backend server ^(development mode^)... >> dev-start.bat
echo cd backend2-nodejs >> dev-start.bat
echo start /B npm run dev >> dev-start.bat
echo echo Backend started in background >> dev-start.bat
echo. >> dev-start.bat
echo REM Wait for backend to start >> dev-start.bat
echo timeout /t 3 /nobreak >nul >> dev-start.bat
echo. >> dev-start.bat
echo REM Start frontend in background >> dev-start.bat
echo echo 🎨 Starting frontend server... >> dev-start.bat
echo cd ../frontend/Word_Generator >> dev-start.bat
echo start /B npm run dev >> dev-start.bat
echo echo Frontend started in background >> dev-start.bat
echo. >> dev-start.bat
echo echo ✅ Application is starting in development mode... >> dev-start.bat
echo echo 📝 Backend: http://localhost:3000 ^(with auto-reload^) >> dev-start.bat
echo echo 🎨 Frontend: http://localhost:5173 ^(or similar Vite port^) >> dev-start.bat
echo echo. >> dev-start.bat
echo echo Close this window to keep servers running, or press any key to stop... >> dev-start.bat
echo pause >nul >> dev-start.bat
echo. >> dev-start.bat
echo REM Stop servers >> dev-start.bat
echo echo 🛑 Stopping servers... >> dev-start.bat
echo taskkill /F /IM node.exe >nul 2>&1 >> dev-start.bat
echo echo ✅ All servers stopped >> dev-start.bat

echo.
echo 🎉 Integration Complete!
echo ======================
echo.
echo 📋 Next Steps:
echo 1. Update backend2-nodejs\.env with your actual GROQ_API_KEY and JWT_SECRET
echo 2. Add your Firebase service account key as backend2-nodejs\firebaseKey.json
echo 3. Run 'dev-start.bat' to start both servers in development mode
echo    or 'start-app.bat' for production mode
echo.
echo 🌐 URLs:
echo • Backend API: http://localhost:3000
echo • Frontend: http://localhost:5173 ^(check terminal for actual Vite port^)
echo.
echo 📚 Available Commands:
echo • dev-start.bat - Start both servers in development mode
echo • start-app.bat - Start both servers in production mode
echo • cd backend2-nodejs ^&^& npm run dev - Start backend only
echo • cd frontend\Word_Generator ^&^& npm run dev - Start frontend only
echo.
echo ⚠️  Important Notes:
echo • Both servers must be running for the application to work
echo • The frontend is configured to connect to the backend on port 3000
echo • Make sure your Firebase project is properly configured
echo • Ensure your GROQ API key is valid and has sufficient credits
echo.
pause
