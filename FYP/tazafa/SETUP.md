# TAZAFA Setup Guide

## Quick Setup (Development)

### Step 1: Install Prerequisites

1. **Python 3.9+**
   ```bash
   python --version
   ```

2. **Node.js 18+**
   ```bash
   node --version
   npm --version
   ```

3. **PostgreSQL 15+**
   ```bash
   # macOS
   brew install postgresql@15
   brew services start postgresql@15
   
   # Ubuntu/Debian
   sudo apt install postgresql-15
   sudo systemctl start postgresql
   
   # Windows
   # Download from https://www.postgresql.org/download/windows/
   ```

4. **Redis 7+**
   ```bash
   # macOS
   brew install redis
   brew services start redis
   
   # Ubuntu/Debian
   sudo apt install redis-server
   sudo systemctl start redis
   
   # Windows
   # Download from https://github.com/microsoftarchive/redis/releases
   ```

5. **Ollama**
   ```bash
   # Visit https://ollama.ai and follow installation instructions
   # Or use:
   curl -fsSL https://ollama.ai/install.sh | sh
   ```

### Step 2: Database Setup

```bash
# Create database and user
psql -U postgres

# In psql:
CREATE DATABASE fyp_db;
CREATE USER fyp WITH PASSWORD 'fyp_pass';
GRANT ALL PRIVILEGES ON DATABASE fyp_db TO fyp;
\q
```

### Step 3: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env

# Edit .env file with your settings
# IMPORTANT: Change JWT_SECRET for production!

# Initialize database (if using migrations)
# python -m app.db.init_db

# Start the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend should now be running at http://localhost:8000

### Step 4: Install Ollama Models

```bash
# In a new terminal, pull the required models
ollama pull llama3:8b
ollama pull mistral:7b
ollama pull llama3:70b
ollama pull codellama:7b

# Verify Ollama is working
curl http://localhost:11434/api/generate -d '{
  "model": "llama3:8b",
  "prompt": "Hello"
}'
```

### Step 5: Frontend Setup

```bash
# In a new terminal
cd frontend

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm run dev
```

Frontend should now be running at http://localhost:5173

### Step 6: Test the Application

1. Open http://localhost:5173 in your browser
2. Click "Get Started" or "Log In / Sign Up"
3. Create a new account
4. Start chatting!

## Verification Checklist

- [ ] PostgreSQL is running (`pg_isready`)
- [ ] Redis is running (`redis-cli ping`)
- [ ] Backend API is running (http://localhost:8000/health)
- [ ] Ollama is running (http://localhost:11434)
- [ ] Ollama models are installed (`ollama list`)
- [ ] Frontend is running (http://localhost:5173)
- [ ] Can create an account
- [ ] Can log in
- [ ] Can send a query and get a response

## Common Issues

### Issue: "Connection refused" when accessing backend

**Solution:**
- Check if backend is running: `curl http://localhost:8000/health`
- Check if port 8000 is available: `lsof -i :8000` (macOS/Linux)
- Restart the backend server

### Issue: "Database connection failed"

**Solution:**
- Verify PostgreSQL is running: `pg_isready`
- Check database exists: `psql -U postgres -l | grep fyp_db`
- Verify credentials in `.env` file
- Check DATABASE_URL format

### Issue: "Ollama not responding"

**Solution:**
- Check Ollama is running: `ollama list`
- Restart Ollama: `ollama serve`
- Verify models are installed: `ollama pull llama3:8b`
- Check OLLAMA_URL in `.env`

### Issue: "Module not found" errors in backend

**Solution:**
- Activate virtual environment: `source venv/bin/activate`
- Reinstall dependencies: `pip install -r requirements.txt`
- Check Python version: `python --version` (should be 3.9+)

### Issue: Frontend can't connect to backend

**Solution:**
- Check VITE_API_URL in `frontend/.env`
- Verify CORS settings in `backend/app/config.py`
- Check browser console for errors
- Try clearing browser cache

### Issue: "Router model not found" warning

**Solution:**
- This is expected on first run
- The system will use fallback routing rules
- To train the router model:
  ```bash
  cd backend/scripts
  python build_dataset.py
  python train_router.py
  ```

## Production Deployment

For production deployment, see [DEPLOYMENT.md](DEPLOYMENT.md) (coming soon)

Key production considerations:
- Use strong JWT_SECRET
- Enable HTTPS
- Use production database credentials
- Set up proper logging
- Configure rate limiting
- Use environment-specific configs
- Set up monitoring and alerts

## Next Steps

1. Explore the chat interface
2. Check the dashboard for routing metrics
3. Customize settings and themes
4. Browse available models in the Agents page
5. Train the ML router with your own data

## Getting Help

- Check the main [README.md](README.md)
- Review API docs at http://localhost:8000/docs
- Check logs in `backend/logs/` (if configured)
- Open an issue on GitHub

---

Happy routing! 🦉
