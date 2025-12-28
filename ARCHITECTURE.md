# Architecture Overview

## System Architecture

```
┌─────────────────┐
│   Frontend      │
│   (Next.js)     │
│   Port: 3000    │
└────────┬────────┘
         │ HTTP/REST
         │
┌────────▼────────┐
│   Backend API   │
│   (Express)     │
│   Port: 3001    │
└────────┬────────┘
         │
    ┌────┴────┬──────────┬──────────┬──────────┐
    │        │          │          │          │
┌───▼───┐ ┌─▼──┐  ┌────▼────┐ ┌───▼───┐ ┌───▼───┐
│ OpenAI│ │TTS │  │Puppeteer│ │FFmpeg │ │OCR/PDF│
│  API  │ │Svc │  │(Slides) │ │(Video)│ │Extract│
└───────┘ └────┘  └─────────┘ └───────┘ └───────┘
```

## Video Generation Pipeline

```
1. Explanation Text
   │
   ├─► AI Service (generateVideoScript)
   │   └─► JSON Slides Array
   │
2. Slides JSON
   │
   ├─► TTS Service (generateAudio)
   │   └─► narration.mp3
   │
   └─► Slide Generator (generateSlideImages)
       └─► slide1.png, slide2.png, ...
   │
3. Combine
   │
   ├─► FFmpeg (create video segments)
   │   └─► slide1_temp.mp4, slide2_temp.mp4, ...
   │
   └─► FFmpeg (concatenate + add audio)
       └─► final.mp4
```

## File Structure

```
explainly/
├── backend/
│   ├── src/
│   │   ├── routes/          # API endpoints
│   │   │   ├── upload.js    # Document upload & text extraction
│   │   │   ├── explanation.js # Explanation generation
│   │   │   └── video.js      # Video generation & status
│   │   ├── services/        # Business logic
│   │   │   ├── aiService.js      # OpenAI integration
│   │   │   ├── documentProcessor.js # PDF/OCR extraction
│   │   │   ├── ttsService.js      # Text-to-speech
│   │   │   ├── slideGenerator.js   # HTML to PNG slides
│   │   │   ├── videoService.js     # FFmpeg video pipeline
│   │   │   └── jobQueue.js         # Background job processing
│   │   ├── utils/
│   │   │   └── setup.js      # Setup utilities
│   │   └── server.js         # Express server
│   ├── uploads/              # Uploaded documents
│   ├── temp/                 # Temporary processing files
│   └── videos/               # Generated videos
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx          # Main UI component
│   │   ├── layout.tsx        # Root layout
│   │   └── globals.css       # Global styles
│   └── public/               # Static assets
│
└── scripts/
    └── setup.sh              # Setup script
```

## API Flow

### 1. Document Upload
```
Client → POST /api/upload
  → Multer (file handling)
  → Document Processor (PDF/OCR)
  → Return extracted text
```

### 2. Explanation Generation
```
Client → POST /api/explanation/generate
  → AI Service (OpenAI)
  → Return simple explanation
```

### 3. Video Generation
```
Client → POST /api/video/generate
  → Job Queue (create job)
  → Return jobId
  
Client → GET /api/video/status/:jobId (polling)
  → Background: Video Service
    → Generate script (AI)
    → Generate audio (TTS)
    → Generate slides (Puppeteer)
    → Create video (FFmpeg)
  → Return status/progress
  
Client → GET /videos/:videoId.mp4
  → Serve video file
```

## Key Design Decisions

### Why Slides + Voice + FFmpeg?
- **Cost-effective**: No expensive AI video APIs
- **Scalable**: Can process many videos concurrently
- **No watermarks**: Full control over output
- **Professional**: Clean, readable slides
- **Fast**: FFmpeg is highly optimized

### Why Background Jobs?
- Video generation takes 1-2 minutes
- Prevents HTTP timeout
- Better user experience with polling
- Can scale with worker processes

### Why In-Memory Job Queue (MVP)?
- Simple to implement
- No external dependencies
- Good for MVP/testing
- Can upgrade to Redis/Bull later

## Technology Choices

### Backend
- **Express**: Simple, well-documented web framework
- **OpenAI API**: Best-in-class language models
- **Puppeteer**: Reliable HTML-to-image conversion
- **FFmpeg**: Industry-standard video processing
- **Tesseract.js**: Client-side OCR (no API needed)

### Frontend
- **Next.js 14**: Modern React framework with App Router
- **TypeScript**: Type safety
- **Axios**: HTTP client

## Scalability Considerations

### Current (MVP)
- In-memory job queue
- Local file storage
- Single process

### Production Ready
- Redis for job queue (Bull)
- Cloud storage (S3, GCS)
- Worker processes
- CDN for video delivery
- Database for job tracking
- Rate limiting
- Authentication

## Security

- File upload validation (type, size)
- CORS configuration
- Environment variables for secrets
- Input sanitization
- Error handling (no sensitive data leaks)

## Performance

- Async video generation
- Efficient FFmpeg encoding
- Optimized slide rendering
- Caching opportunities (explanation, audio)

