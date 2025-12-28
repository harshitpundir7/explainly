#!/bin/bash

echo "🚀 Setting up Explain It Simply..."

# Create directories
echo "📁 Creating directories..."
mkdir -p backend/uploads backend/temp backend/videos
echo "✅ Directories created"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi
echo "✅ Node.js $(node -v) found"

# Check FFmpeg
if ! command -v ffmpeg &> /dev/null; then
    echo "⚠️  FFmpeg is not installed."
    echo "Please install FFmpeg:"
    echo "  macOS: brew install ffmpeg"
    echo "  Ubuntu/Debian: sudo apt-get install ffmpeg"
    echo "  Windows: Download from https://ffmpeg.org/"
    exit 1
fi
echo "✅ FFmpeg $(ffmpeg -version | head -n 1) found"

# Install dependencies
echo "📦 Installing dependencies..."
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy backend/.env.example to backend/.env and add your OPENAI_API_KEY"
echo "2. Copy frontend/.env.local.example to frontend/.env.local"
echo "3. Run 'npm run dev' to start both frontend and backend"
echo ""

