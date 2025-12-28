import express from 'express';
import { generateAudio } from '../services/ttsService.js';
import { v4 as uuidv4 } from 'uuid';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Generate audio from explanation
router.post('/generate', async (req, res, next) => {
  try {
    const { explanation, language = 'english' } = req.body;

    if (!explanation) {
      return res.status(400).json({ error: 'Explanation is required' });
    }

    // Generate audio directly (no background job needed for audio)
    const audioId = uuidv4();
    const audioDir = process.env.AUDIO_DIR || join(__dirname, '../../audio');
    mkdirSync(audioDir, { recursive: true });
    
    const audioPath = join(audioDir, `${audioId}.mp3`);
    
    // Generate audio from explanation text
    await generateAudio(explanation, language, audioPath);

    res.json({
      success: true,
      audioId,
      audioUrl: `/audio/${audioId}.mp3`
    });
  } catch (error) {
    next(error);
  }
});

// Get audio URL
router.get('/:audioId', (req, res) => {
  const { audioId } = req.params;
  const audioUrl = `/audio/${audioId}.mp3`;
  res.json({ success: true, audioUrl });
});

export default router;

