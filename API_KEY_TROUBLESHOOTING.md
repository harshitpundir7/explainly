# API Key Troubleshooting

## Issue: "Invalid OpenAI API key"

If you're seeing this error even after adding your API key to `.env`, follow these steps:

## Step 1: Verify .env File Location

Make sure the `.env` file is in the **backend** directory:

```
explainly/
└── backend/
    ├── .env          ← Should be here
    ├── package.json
    └── src/
```

## Step 2: Check .env File Format

Your `.env` file should look like this (NO quotes, NO spaces around =):

```env
OPENAI_API_KEY=sk-proj-your-actual-key-here
```

**Common mistakes:**
- ❌ `OPENAI_API_KEY="sk-proj-..."` (quotes not needed)
- ❌ `OPENAI_API_KEY = sk-proj-...` (spaces around =)
- ❌ `OPENAI_API_KEY= sk-proj-...` (space after =)
- ✅ `OPENAI_API_KEY=sk-proj-...` (correct)

## Step 3: Restart Backend Server

**IMPORTANT:** After changing `.env`, you MUST restart the backend server!

```bash
cd backend
# Stop the server (Ctrl+C)
npm run dev
```

The server needs to restart to load the new environment variables.

## Step 4: Verify API Key is Loaded

Test if the API key is being loaded:

```bash
cd backend
node -e "require('dotenv').config(); console.log('API Key:', process.env.OPENAI_API_KEY ? 'Found' : 'NOT FOUND');"
```

Should output: `API Key: Found`

## Step 5: Check API Key Validity

1. Go to https://platform.openai.com/api-keys
2. Verify your API key exists and is active
3. If it's revoked or expired, create a new one
4. Copy the new key and update `backend/.env`

## Step 6: Test API Key Directly

Test your API key with curl:

```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY_HERE"
```

If you get a 401 error, the key is invalid.
If you get a 200 response, the key is valid.

## Common Issues

### Issue: "API Key not found"
- Check `.env` file is in `backend/` directory
- Check file is named exactly `.env` (not `.env.local` or `.env.example`)
- Restart backend server

### Issue: "Invalid API key"
- Verify key is correct (no extra spaces, no quotes)
- Check key is active at https://platform.openai.com/api-keys
- Make sure you copied the full key (they're very long!)
- Restart backend server after updating

### Issue: "Quota exceeded"
- Add credits at https://platform.openai.com/account/billing
- Wait 5-10 minutes for activation

## Still Not Working?

1. Double-check the `.env` file location
2. Make sure there are NO spaces or quotes around the API key
3. Restart the backend server
4. Check backend terminal for any error messages
5. Verify the API key at https://platform.openai.com/api-keys

