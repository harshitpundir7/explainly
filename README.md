# Explain It Simply

A SaaS web application that helps people understand complex documents (legal notices, bank documents, terms & conditions, medical reports) by providing simple explanations and auto-generated video explanations.

## Features

- **Document Upload**: Upload PDF or images, or paste text directly
- **Text Extraction**: Automatic OCR and PDF text extraction
- **AI Explanation**: Generate simple, easy-to-understand explanations in English, Hindi, or Hinglish
- **Video Generation**: Auto-generate professional video explanations using slides + voice + FFmpeg
- **Multi-language Support**: English, Hindi, and Hinglish

## Tech Stack

### Backend
- Node.js + Express
- OpenAI API (for explanations)
- Google Cloud TTS / OpenAI TTS (for voice)
- Puppeteer (for slide generation)
- FFmpeg (for video creation)
- Tesseract.js (for OCR)
- pdf-parse (for PDF extraction)

### Frontend
- Next.js 14
- React
- TypeScript
- Axios

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- FFmpeg installed on your system
- OpenAI API key
- (Optional) Google Cloud credentials for TTS

### Installation

1. **Clone and install dependencies:**
```bash
npm run install:all
```

2. **Set up environment variables:**

Backend (create `backend/.env`):
```env
PORT=3001
NODE_ENV=development
OPENAI_API_KEY=your_openai_api_key_here
FRONTEND_URL=http://localhost:3000
```

Frontend (create `frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

3. **Install FFmpeg:**
   - macOS: `brew install ffmpeg`
   - Ubuntu/Debian: `sudo apt-get install ffmpeg`
   - Windows: Download from https://ffmpeg.org/

4. **Create necessary directories:**
```bash
mkdir -p backend/uploads backend/temp backend/videos
```

5. **Run the application:**

Development (both frontend and backend):
```bash
npm run dev
```

Or run separately:
```bash
# Backend
npm run dev:backend

# Frontend (in another terminal)
npm run dev:frontend
```

## API Endpoints

### Upload Document
```
POST /api/upload
Content-Type: multipart/form-data
Body: { document: File } OR { text: string }
```

### Generate Explanation
```
POST /api/explanation/generate
Body: { text: string, language: 'english' | 'hindi' | 'hinglish' }
```

### Generate Video
```
POST /api/video/generate
Body: { explanation: string, language: string }
Response: { jobId: string }
```

### Check Video Status
```
GET /api/video/status/:jobId
Response: { status: 'queued' | 'processing' | 'completed' | 'failed', progress: number, videoId?: string }
```

### Get Video
```
GET /videos/:videoId.mp4
```

## Architecture

### Video Generation Pipeline

1. **AI Explanation → Video Script**: Convert explanation to structured JSON with 5-7 slides
2. **Text → Voice**: Generate MP3 audio using TTS
3. **Slide Images**: Generate PNG images from HTML templates using Puppeteer
4. **Video Assembly**: Combine slides + audio using FFmpeg

### Background Processing

Video generation runs asynchronously using a simple job queue. Jobs are processed in the background and status can be polled via the API.

## Project Structure

```
explainly/
├── backend/
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── server.js        # Express server
│   ├── uploads/             # Uploaded documents
│   ├── temp/                # Temporary files
│   └── videos/              # Generated videos
├── frontend/
│   ├── app/                 # Next.js app directory
│   └── public/              # Static assets
└── package.json             # Root workspace config
```

## Important Notes

- ⚠️ This app does NOT provide professional legal, medical, or financial advice
- Always includes disclaimers in generated content
- Video generation is a premium feature and runs asynchronously
- For production, consider using Redis for job queue and proper file storage (S3, etc.)

## License

Private - All rights reserved

