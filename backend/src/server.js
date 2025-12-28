import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import uploadRoutes from './routes/upload.js';
import explanationRoutes from './routes/explanation.js';
import audioRoutes from './routes/video.js'; // Reusing video.js file but it's now for audio
import { createDirectories } from './utils/setup.js';

dotenv.config();

// Setup on server start
createDirectories();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Routes
app.use('/api/upload', uploadRoutes);
app.use('/api/explanation', explanationRoutes);
app.use('/api/audio', audioRoutes);

// Serve static files (audio)
app.use('/audio', express.static(join(__dirname, '../audio')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Explain It Simply API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 API Health: http://localhost:${PORT}/api/health`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use.`);
    console.error(`   Please stop the other process or use a different port.`);
    console.error(`   To find and kill the process: lsof -ti:${PORT} | xargs kill -9`);
    process.exit(1);
  } else {
    console.error('❌ Server error:', err);
    process.exit(1);
  }
});

export default app;

