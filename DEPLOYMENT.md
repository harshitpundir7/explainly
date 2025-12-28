# 🚀 Deployment Guide

This guide covers deploying both the frontend and backend of Explain It Simply.

## 📋 Prerequisites

- Node.js 18+ installed
- Git repository set up
- API keys configured (OpenRouter, etc.)

## 🎯 Deployment Options

### Option 1: Vercel (Frontend) + Railway/Render (Backend) - **Recommended**

### Option 2: Full Stack on Railway/Render

### Option 3: VPS Deployment (DigitalOcean, AWS EC2, etc.)

---

## 🌐 Frontend Deployment (Next.js)

### Deploy to Vercel (Easiest)

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your repository
   - Set root directory to `frontend`
   - Add environment variable:
     ```
     NEXT_PUBLIC_API_URL=https://your-backend-url.com
     ```
   - Click "Deploy"

3. **Vercel will automatically:**
   - Build your Next.js app
   - Deploy it
   - Give you a URL (e.g., `explainly.vercel.app`)

### Deploy to Netlify

1. **Build the frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy**
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop the `frontend/.next` folder, OR
   - Connect GitHub and auto-deploy
   - Add environment variable: `NEXT_PUBLIC_API_URL`

---

## 🔧 Backend Deployment

### Deploy to Railway (Recommended)

1. **Prepare for deployment**
   ```bash
   cd backend
   ```

2. **Create `railway.json`** (optional)
   ```json
   {
     "$schema": "https://railway.app/railway.schema.json",
     "build": {
       "builder": "NIXPACKS"
     },
     "deploy": {
       "startCommand": "npm start",
       "restartPolicyType": "ON_FAILURE",
       "restartPolicyMaxRetries": 10
     }
   }
   ```

3. **Deploy on Railway**
   - Go to [railway.app](https://railway.app)
   - Sign up/login
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Set root directory to `backend`
   - Railway will auto-detect Node.js

4. **Add Environment Variables**
   - Go to Variables tab
   - Add:
     ```
     PORT=3001
     FRONTEND_URL=https://your-frontend-url.vercel.app
     OPENROUTER_API_KEY=your-key-here
     NODE_ENV=production
     ```

5. **Get your backend URL**
   - Railway provides: `https://your-app.railway.app`
   - Update frontend's `NEXT_PUBLIC_API_URL` with this URL

### Deploy to Render

1. **Create `render.yaml`** in project root:
   ```yaml
   services:
     - type: web
       name: explainly-backend
       env: node
       buildCommand: cd backend && npm install
       startCommand: cd backend && npm start
       envVars:
         - key: NODE_ENV
           value: production
         - key: PORT
           value: 3001
         - key: FRONTEND_URL
           value: https://your-frontend-url.vercel.app
         - key: OPENROUTER_API_KEY
           value: your-key-here
   ```

2. **Deploy on Render**
   - Go to [render.com](https://render.com)
   - Sign up/login
   - Click "New" → "Web Service"
   - Connect GitHub repository
   - Set root directory to `backend`
   - Add environment variables
   - Deploy

### Deploy to Fly.io

1. **Install Fly CLI**
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. **Create `fly.toml`** in `backend/`:
   ```toml
   app = "explainly-backend"
   primary_region = "iad"

   [build]

   [env]
     PORT = "3001"
     NODE_ENV = "production"

   [[services]]
     internal_port = 3001
     protocol = "tcp"

     [[services.ports]]
       port = 80
       handlers = ["http"]
       force_https = true

     [[services.ports]]
       port = 443
       handlers = ["tls", "http"]
   ```

3. **Deploy**
   ```bash
   cd backend
   fly launch
   fly secrets set OPENROUTER_API_KEY=your-key
   fly secrets set FRONTEND_URL=https://your-frontend-url.vercel.app
   fly deploy
   ```

---

## 🖥️ VPS Deployment (DigitalOcean, AWS, etc.)

### Step 1: Set up server

```bash
# SSH into your server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2 (process manager)
npm install -g pm2

# Install Nginx
apt install -y nginx
```

### Step 2: Clone and setup

```bash
# Clone repository
git clone https://github.com/your-username/explainly.git
cd explainly

# Setup backend
cd backend
npm install
cp .env.example .env
# Edit .env with your values
npm run build

# Setup frontend
cd ../frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with backend URL
npm run build
```

### Step 3: Configure PM2

```bash
# Start backend with PM2
cd backend
pm2 start src/server.js --name explainly-backend
pm2 save
pm2 startup
```

### Step 4: Configure Nginx

Create `/etc/nginx/sites-available/explainly`:

```nginx
# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/explainly /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Step 5: SSL with Let's Encrypt

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com -d api.yourdomain.com
```

---

## 🔐 Environment Variables

### Backend (.env)

```env
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url.vercel.app
OPENROUTER_API_KEY=your-openrouter-key
SITE_URL=https://your-frontend-url.vercel.app
SITE_NAME=Explain It Simply
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
```

---

## 📦 Build Commands

### Backend
```bash
cd backend
npm install
npm start  # Production
# or
npm run dev  # Development
```

### Frontend
```bash
cd frontend
npm install
npm run build
npm start  # Production
# or
npm run dev  # Development
```

---

## ✅ Post-Deployment Checklist

- [ ] Backend is running and accessible
- [ ] Frontend environment variable `NEXT_PUBLIC_API_URL` is set
- [ ] CORS is configured correctly in backend
- [ ] API keys are set in backend
- [ ] Health check endpoint works: `/api/health`
- [ ] File uploads work
- [ ] Audio generation works
- [ ] SSL/HTTPS is enabled
- [ ] Error logging is set up

---

## 🐛 Troubleshooting

### Backend not accessible
- Check firewall rules
- Verify PORT is correct
- Check CORS settings
- Verify environment variables

### Frontend can't connect to backend
- Check `NEXT_PUBLIC_API_URL` is correct
- Verify CORS allows frontend domain
- Check backend logs

### Build errors
- Ensure Node.js version is 18+
- Clear `node_modules` and reinstall
- Check for missing dependencies

---

## 🚀 Quick Deploy Script

Create `deploy.sh`:

```bash
#!/bin/bash

echo "🚀 Deploying Explain It Simply..."

# Backend
echo "📦 Building backend..."
cd backend
npm install
npm run build

# Frontend
echo "📦 Building frontend..."
cd ../frontend
npm install
npm run build

echo "✅ Build complete!"
echo "📝 Don't forget to set environment variables!"
```

Make it executable:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

## 📚 Additional Resources

- [Vercel Deployment Docs](https://vercel.com/docs)
- [Railway Docs](https://docs.railway.app)
- [Render Docs](https://render.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

## 💡 Pro Tips

1. **Use environment variables** - Never commit API keys
2. **Enable HTTPS** - Always use SSL in production
3. **Set up monitoring** - Use services like Sentry for error tracking
4. **Use CDN** - For faster static asset delivery
5. **Enable caching** - For better performance
6. **Set up backups** - Regular database/uploads backups if needed

---

Need help? Check the logs:
- Backend: `pm2 logs explainly-backend`
- Frontend: Check Vercel/Netlify logs

