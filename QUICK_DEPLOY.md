# ⚡ Quick Deployment Guide

## 🎯 Fastest Way: Vercel + Railway

### 1. Deploy Backend (Railway) - 5 minutes

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Set **Root Directory** to `backend`
5. Go to **Variables** tab and add:
   ```
   PORT=3001
   NODE_ENV=production
   FRONTEND_URL=https://your-app.vercel.app (update after frontend deploy)
   OPENROUTER_API_KEY=your-key-here
   ```
6. Railway will auto-deploy
7. Copy your backend URL (e.g., `https://explainly-backend.railway.app`)

### 2. Deploy Frontend (Vercel) - 3 minutes

1. Go to [vercel.com](https://vercel.com) and sign up
2. Click "New Project"
3. Import your GitHub repository
4. Set **Root Directory** to `frontend`
5. Add environment variable:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
   ```
6. Click "Deploy"
7. Copy your frontend URL

### 3. Update Backend CORS

1. Go back to Railway
2. Update `FRONTEND_URL` variable with your Vercel URL
3. Redeploy backend

### 4. Test

- Visit your Vercel URL
- Try uploading a document
- Check if everything works!

---

## 🚀 Alternative: Render (Full Stack)

### Backend on Render

1. Go to [render.com](https://render.com)
2. New → Web Service
3. Connect GitHub repo
4. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add environment variables
6. Deploy

### Frontend on Render

1. New → Static Site
2. Connect GitHub repo
3. Settings:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `.next`
4. Add environment variable: `NEXT_PUBLIC_API_URL`
5. Deploy

---

## 📝 Environment Variables Checklist

### Backend
- ✅ `PORT=3001`
- ✅ `NODE_ENV=production`
- ✅ `FRONTEND_URL` (your frontend URL)
- ✅ `OPENROUTER_API_KEY`
- ✅ `SITE_URL` (same as FRONTEND_URL)
- ✅ `SITE_NAME=Explain It Simply`

### Frontend
- ✅ `NEXT_PUBLIC_API_URL` (your backend URL)

---

## 🔍 Verify Deployment

1. **Backend Health Check**
   ```
   https://your-backend-url.com/api/health
   ```
   Should return: `{"status":"ok",...}`

2. **Frontend**
   - Visit your frontend URL
   - Check browser console for errors
   - Try uploading a document

3. **Common Issues**
   - CORS errors → Update `FRONTEND_URL` in backend
   - 404 errors → Check API URL in frontend
   - Build fails → Check Node.js version (needs 18+)

---

## 🎉 Done!

Your app should now be live! 🚀

