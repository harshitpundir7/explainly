# Quick Start Guide

## Prerequisites

1. **Node.js 18+** - [Download](https://nodejs.org/)
2. **FFmpeg** - Required for video generation
   - macOS: `brew install ffmpeg`
   - Ubuntu/Debian: `sudo apt-get install ffmpeg`
   - Windows: [Download](https://ffmpeg.org/download.html)
3. **OpenAI API Key** - Get from [OpenAI](https://platform.openai.com/api-keys)

## Installation

1. **Clone and install:**
```bash
npm run install:all
```

Or manually:
```bash
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

2. **Set up environment variables:**

Create `backend/.env`:
```env
PORT=3001
NODE_ENV=development
OPENAI_API_KEY=sk-your-key-here
FRONTEND_URL=http://localhost:3000
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

3. **Create directories:**
```bash
mkdir -p backend/uploads backend/temp backend/videos
```

## Running the Application

**Option 1: Run both together**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 (Backend):
```bash
npm run dev:backend
```

Terminal 2 (Frontend):
```bash
npm run dev:frontend
```

## Usage

1. Open http://localhost:3000 in your browser
2. Upload a PDF/image or paste text
3. Select your preferred language (English/Hindi/Hinglish)
4. Click "Extract Text"
5. Click "Generate Simple Explanation"
6. Click "Generate Video Explanation"
7. Wait for video generation (this may take 1-2 minutes)
8. Watch and download your video!

## API Endpoints

- `POST /api/upload` - Upload document or text
- `POST /api/explanation/generate` - Generate explanation
- `POST /api/video/generate` - Start video generation
- `GET /api/video/status/:jobId` - Check video status
- `GET /videos/:videoId.mp4` - Download video

## Troubleshooting

### FFmpeg not found
- Make sure FFmpeg is installed and in your PATH
- Verify with: `ffmpeg -version`

### OpenAI API errors
- Check your API key is correct
- Ensure you have credits in your OpenAI account
- Check rate limits

### Video generation fails
- Check FFmpeg is working: `ffmpeg -version`
- Check backend logs for detailed error messages
- Ensure temp directory has write permissions

### Port already in use
- Change PORT in `backend/.env`
- Update `NEXT_PUBLIC_API_URL` in `frontend/.env.local`

## Production Considerations

- Use Redis for job queue (currently in-memory)
- Use cloud storage (S3, etc.) for files
- Add authentication/authorization
- Set up proper error monitoring
- Use environment-specific configs
- Add rate limiting
- Implement proper logging

