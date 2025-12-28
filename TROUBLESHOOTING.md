# Troubleshooting Guide

## Error: ERR_CONNECTION_REFUSED

**Problem:** Frontend cannot connect to backend server.

**Solution:**

1. **Make sure backend server is running:**
   ```bash
   cd backend
   npm run dev
   ```
   
   You should see:
   ```
   🚀 Server running on http://localhost:3001
   📝 API Health: http://localhost:3001/api/health
   ```

2. **Create frontend/.env.local file:**
   ```bash
   cd frontend
   echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
   ```

3. **Restart frontend after creating .env.local:**
   ```bash
   # Stop frontend (Ctrl+C)
   # Then restart:
   npm run dev
   ```

4. **Verify backend is accessible:**
   Open http://localhost:3001/api/health in your browser
   You should see: `{"status":"ok","message":"Explain It Simply API is running"}`

## Quick Fix Steps

### Step 1: Start Backend
```bash
cd backend
npm run dev
```

Keep this terminal open. The backend must be running.

### Step 2: Create Frontend Config
```bash
cd frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
```

### Step 3: Start Frontend (in a new terminal)
```bash
cd frontend
npm run dev
```

### Step 4: Test
1. Open http://localhost:3000
2. Paste some text in the textarea
3. Click "Extract Text"

## Common Issues

### Port 3001 already in use
**Solution:** Change the port in `backend/.env`:
```env
PORT=3002
```
Then update `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3002
```

### Backend dependencies not installed
```bash
cd backend
npm install
```

### Frontend dependencies not installed
```bash
cd frontend
npm install
```

### Environment variables not loading
- Make sure `.env` files are in the correct directories
- Restart the server after changing `.env` files
- For Next.js, `.env.local` changes require a restart

## Verification Checklist

- [ ] Backend server is running (check terminal output)
- [ ] Backend health check works: http://localhost:3001/api/health
- [ ] `frontend/.env.local` exists with `NEXT_PUBLIC_API_URL=http://localhost:3001`
- [ ] Frontend is running on http://localhost:3000
- [ ] No port conflicts (3000 and 3001 are free)

## Still Having Issues?

1. Check backend terminal for error messages
2. Check browser console (F12) for detailed errors
3. Verify both servers are running in separate terminals
4. Make sure you're using the correct ports

