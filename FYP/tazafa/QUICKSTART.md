# Quick Start Guide

## Frontend Only (No Backend Required)

The frontend now works in **demo mode** without needing the backend!

### Windows

1. Double-click `start-frontend.bat`
2. Wait for it to install dependencies
3. Open http://localhost:5173 in Chrome
4. Done! 🎉

### Manual Start

```bash
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173**

---

## What Works in Demo Mode?

✅ **Chat Interface** - Send queries and get mock responses  
✅ **Model Routing** - See which model would be selected  
✅ **Dashboard** - View system status and models  
✅ **Agents Page** - Browse available AI models  
✅ **Settings** - Customize theme, profile, preferences  
✅ **Dark Mode** - Toggle between light and dark themes  
✅ **Authentication UI** - Login/signup forms (mock)  

---

## Features You Can Test

### 1. Chat
- Type any question
- See routing decisions in real-time
- View model selection reasoning
- Check response times and complexity

### 2. Dashboard
- Monitor system health
- View available models
- Understand routing pipeline

### 3. Agents
- Browse 6 AI models
- Filter by complexity
- See performance metrics

### 4. Settings
- **Profile**: Update username/email
- **Appearance**: Toggle dark mode, change accent color
- **Notifications**: Configure preferences
- **Privacy**: View data settings

---

## Connecting to Real Backend (Later)

When you're ready to connect the real backend:

1. Install Python 3.9+
2. Install PostgreSQL and Redis
3. Install Ollama and pull models
4. Run backend setup (see SETUP.md)
5. Change `USE_MOCK = false` in `frontend/src/pages/Chat.jsx`

---

## Troubleshooting

### "npm is not recognized"
- Install Node.js from https://nodejs.org
- Restart your terminal

### Port 5173 already in use
- Stop other Vite servers
- Or change port in `vite.config.js`

### Page won't load
- Check terminal for errors
- Try `npm install` again
- Clear browser cache

---

## Next Steps

1. ✅ Explore the chat interface
2. ✅ Try different query types
3. ✅ Check the dashboard
4. ✅ Browse available models
5. ✅ Customize settings and theme
6. 📚 Read SETUP.md to connect the backend

---

**Enjoy TAZAFA!** 🦉
