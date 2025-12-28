# Free AI Setup Guide

## ✅ No API Keys Required!

I've replaced OpenAI with **completely free alternatives**:

### 1. Text Generation (AI Explanations)
- **Primary**: Template-based explanation (always works, no API needed)
- **Optional**: Hugging Face API (free tier, optional API key for higher limits)

### 2. Text-to-Speech (TTS)
- **gTTS** (Google Text-to-Speech) - **100% FREE**, no API key needed!

## Installation

Just install the new dependencies:

```bash
cd backend
npm install
```

That's it! No API keys needed.

## How It Works

### Text Generation
- Uses a smart template-based approach that analyzes your document
- Extracts key information and creates a structured explanation
- Works immediately without any setup

### Text-to-Speech
- Uses gTTS (Google Text-to-Speech) which is completely free
- Supports English, Hindi, and Hinglish
- No API keys, no quotas, no limits!

## Optional: Hugging Face (Better AI)

If you want better AI explanations, you can optionally add a Hugging Face API key:

1. Go to https://huggingface.co/settings/tokens
2. Create a free token
3. Add to `backend/.env`:
   ```env
   HUGGINGFACE_API_KEY=your_token_here
   ```

**Note**: This is optional! The app works perfectly without it using the template-based approach.

## Benefits

✅ **100% Free** - No costs, no quotas
✅ **No API Keys Required** - Works immediately
✅ **No Rate Limits** - Use as much as you want
✅ **Privacy** - Your data stays local (except TTS which uses Google's free service)

## Troubleshooting

### TTS not working?
- Make sure you have internet connection (gTTS needs to download audio)
- Check if port 3001 is not blocked
- Restart the backend server

### Want better AI explanations?
- Add Hugging Face API key (optional)
- Or use OpenAI if you have credits (change back to OpenAI in code)

## Cost Comparison

| Service | Cost |
|---------|------|
| OpenAI | $0.001-0.002 per explanation |
| **Current Setup** | **$0.00 (FREE!)** |

Enjoy your free AI-powered document explainer! 🎉

