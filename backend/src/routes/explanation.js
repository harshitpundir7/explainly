import express from 'express';
import { generateExplanation } from '../services/aiService.js';

const router = express.Router();

// Generate explanation from text
router.post('/generate', async (req, res, next) => {
  try {
    const { text, language = 'english' } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text content is required' });
    }

    const explanation = await generateExplanation(text, language);

    res.json({
      success: true,
      explanation
    });
  } catch (error) {
    next(error);
  }
});

export default router;

