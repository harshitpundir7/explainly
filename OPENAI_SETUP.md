# OpenAI API Setup Guide

## Error: Quota Exceeded (429)

If you're seeing this error:
```
AI explanation generation failed: 429 You exceeded your current quota
```

This means your OpenAI API account has run out of credits.

## How to Fix

### Step 1: Check Your OpenAI Account

1. Go to https://platform.openai.com/account/billing
2. Sign in to your OpenAI account
3. Check your current usage and credits

### Step 2: Add Credits

1. Click on "Add payment method" or "Add credits"
2. Add a payment method (credit card)
3. Add credits to your account
4. Wait a few minutes for the credits to be activated

### Step 3: Verify API Key

Make sure your API key is correct in `backend/.env`:

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

To get your API key:
1. Go to https://platform.openai.com/api-keys
2. Create a new API key or copy an existing one
3. Paste it in `backend/.env`

### Step 4: Restart Backend

After updating your API key or adding credits:

```bash
cd backend
# Stop the server (Ctrl+C)
npm run dev
```

## Alternative: Use a Different Model

If you want to use a cheaper model, you can modify `backend/src/services/aiService.js`:

Change from:
```javascript
model: 'gpt-4o-mini',
```

To:
```javascript
model: 'gpt-3.5-turbo',  // Cheaper option
```

## Cost Estimates

- **gpt-4o-mini**: ~$0.15 per 1M input tokens, ~$0.60 per 1M output tokens
- **gpt-3.5-turbo**: ~$0.50 per 1M input tokens, ~$1.50 per 1M output tokens

For a typical document explanation:
- Input: ~500-1000 tokens
- Output: ~500-1000 tokens
- Cost per explanation: ~$0.001-0.002 (very cheap!)

## Free Tier

OpenAI offers $5 free credits when you first sign up. After that, you need to add a payment method.

## Troubleshooting

### Still Getting 429 Error After Adding Credits?

1. Wait 5-10 minutes for credits to activate
2. Check your usage dashboard: https://platform.openai.com/usage
3. Verify your API key is correct
4. Make sure you're using the correct API key (not a revoked one)

### Getting 401 Error?

- Your API key is invalid or expired
- Get a new key from https://platform.openai.com/api-keys

### Getting 403 Error?

- Your API key doesn't have permission to use the model
- Check your account status and permissions

## Need Help?

- OpenAI Support: https://help.openai.com/
- API Documentation: https://platform.openai.com/docs
- Community: https://community.openai.com/

