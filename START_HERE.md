# 🚀 Quick Start - Fix Connection Error

## The Problem
You're getting `ERR_CONNECTION_REFUSED` because the **backend server is not running**.

## The Solution (3 Steps)

### Step 1: Start Backend Server
Open a terminal and run:
```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3001
```

**Keep this terminal open!** The backend must stay running.

### Step 2: Create Frontend Config File
In another terminal, run:
```bash
cd frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
```

### Step 3: Start Frontend (if not already running)
```bash
cd frontend
npm run dev
```

## Verify It Works

1. Open http://localhost:3001/api/health in your browser
   - Should show: `{"status":"ok","message":"Explain It Simply API is running"}`

2. Open http://localhost:3000
   - Paste text in textarea
   - Click "Extract Text"
   - Should work now! ✅

## Important Notes

- **Backend must be running** before frontend can work
- Both servers run in **separate terminals**
- Backend runs on port **3001**
- Frontend runs on port **3000**

## Still Not Working?

Check:
- [ ] Backend terminal shows "Server running on http://localhost:3001"
- [ ] You can access http://localhost:3001/api/health
- [ ] `frontend/.env.local` file exists
- [ ] Frontend restarted after creating `.env.local`
