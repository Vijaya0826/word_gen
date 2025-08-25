#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Word Generator Backend (Node.js)...');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
    console.log('⚠️  .env file not found. Creating template...');
    const envTemplate = `GROQ_API_KEY=your_groq_api_key_here
JWT_SECRET=your_jwt_secret_here
PORT=3000`;
    fs.writeFileSync(envPath, envTemplate);
    console.log('✅ .env file created. Please update with your actual values.');
} else {
    console.log('✅ .env file already exists.');
}

// Check if firebaseKey.json exists
const firebaseKeyPath = path.join(__dirname, 'firebaseKey.json');
if (!fs.existsSync(firebaseKeyPath)) {
    console.log('⚠️  firebaseKey.json not found.');
    console.log('   Please download your Firebase service account key from:');
    console.log('   Firebase Console → Project Settings → Service Accounts → Generate New Private Key');
    console.log('   Save it as firebaseKey.json in this directory.');
} else {
    console.log('✅ firebaseKey.json found.');
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
    console.log('📦 Installing dependencies...');
    const { execSync } = require('child_process');
    try {
        execSync('npm install', { stdio: 'inherit', cwd: __dirname });
        console.log('✅ Dependencies installed successfully.');
    } catch (error) {
        console.error('❌ Failed to install dependencies:', error.message);
        process.exit(1);
    }
} else {
    console.log('✅ Dependencies already installed.');
}

console.log('\n🎉 Setup complete!');
console.log('\nNext steps:');
console.log('1. Update .env file with your actual GROQ_API_KEY and JWT_SECRET');
console.log('2. Ensure firebaseKey.json is properly configured');
console.log('3. Run "npm run dev" to start the development server');
console.log('4. Visit http://localhost:3000 to check if the server is running');

console.log('\n📚 For more information, see README.md');
