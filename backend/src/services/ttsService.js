import { writeFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import dotenv from 'dotenv';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const gTTS = require('gtts');

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Generate audio from text using free TTS (gTTS - Google Text-to-Speech)
 */
export async function generateAudio(text, language = 'english', outputPath) {
  const languageCode = {
    english: 'en',
    hindi: 'hi',
    hinglish: 'en' // Hinglish uses English TTS
  }[language] || 'en';

  // Clean text for TTS - remove markdown formatting
  const cleanText = cleanTextForTTS(text);

  try {
    return await generateAudioWithGTTS(cleanText, languageCode, outputPath);
  } catch (error) {
    console.error('TTS generation error:', error);
    throw new Error(`TTS generation failed: ${error.message}`);
  }
}

/**
 * Clean markdown text for TTS - remove formatting that doesn't sound good in audio
 */
function cleanTextForTTS(text) {
  let clean = text;
  
  // Remove markdown headers
  clean = clean.replace(/^#+\s+/gm, '');
  
  // Remove bold/italic markers
  clean = clean.replace(/\*\*/g, '');
  clean = clean.replace(/\*/g, '');
  clean = clean.replace(/__/g, '');
  clean = clean.replace(/_/g, '');
  
  // Remove code blocks
  clean = clean.replace(/```[\s\S]*?```/g, '');
  clean = clean.replace(/`[^`]+`/g, '');
  
  // Remove links but keep text
  clean = clean.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');
  
  // Remove horizontal rules
  clean = clean.replace(/^---$/gm, '');
  clean = clean.replace(/^___$/gm, '');
  
  // Replace bullet points with "point" for better TTS
  clean = clean.replace(/^[\s]*[-•*]\s+/gm, 'Point: ');
  
  // Replace numbered lists
  clean = clean.replace(/^\d+\.\s+/gm, '');
  
  // Remove extra whitespace
  clean = clean.replace(/\n{3,}/g, '\n\n');
  clean = clean.replace(/[ \t]+/g, ' ');
  
  // Remove emojis (they don't sound good in TTS)
  clean = clean.replace(/[\u{1F300}-\u{1F9FF}]/gu, '');
  clean = clean.replace(/[\u{2600}-\u{26FF}]/gu, '');
  clean = clean.replace(/[\u{2700}-\u{27BF}]/gu, '');
  
  return clean.trim();
}

/**
 * Generate audio using gTTS (Google Text-to-Speech - FREE, no API key needed)
 */
async function generateAudioWithGTTS(text, languageCode, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      // gTTS is free and doesn't require API keys
      const tts = new gTTS(text, languageCode);
      
      tts.save(outputPath, (err) => {
        if (err) {
          console.error('gTTS error:', err);
          reject(new Error(`gTTS failed: ${err.message}`));
        } else {
          console.log('✅ Audio generated successfully with gTTS');
          resolve(outputPath);
        }
      });
    } catch (error) {
      reject(new Error(`gTTS initialization failed: ${error.message}`));
    }
  });
}

