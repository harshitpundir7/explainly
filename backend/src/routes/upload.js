import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { extractTextFromDocument } from '../services/documentProcessor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || join(__dirname, '../../uploads');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and images are allowed.'));
    }
  }
});

// Upload document and extract text
router.post('/', upload.single('document'), async (req, res, next) => {
  try {
    if (!req.file && !req.body.text) {
      return res.status(400).json({ error: 'Please provide either a document file or text content' });
    }

    let extractedText = '';

    if (req.file) {
      // Extract text from uploaded document
      extractedText = await extractTextFromDocument(req.file.path, req.file.mimetype);
    } else if (req.body.text) {
      // Use provided text directly
      extractedText = req.body.text;
    }

    res.json({
      success: true,
      text: extractedText,
      ...(req.file && { fileId: req.file.filename })
    });
  } catch (error) {
    next(error);
  }
});

export default router;

