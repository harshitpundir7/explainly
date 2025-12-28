#!/bin/bash

echo "🚀 Starting Explain It Simply Backend Server..."
echo ""

cd "$(dirname "$0")/../backend"

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env file not found!"
    echo "Creating .env from .env.example..."
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ Created .env file. Please add your OPENAI_API_KEY!"
    else
        echo "❌ .env.example not found. Please create .env manually."
        exit 1
    fi
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Create directories
mkdir -p uploads temp videos

echo ""
echo "✅ Starting server on http://localhost:3001"
echo ""

npm run dev

