# TAZAFA - Intelligent Query Routing System

TAZAFA is a full-stack application that intelligently routes user queries to the most appropriate AI language model based on complexity, domain, and cost-performance metrics.

## 🎯 Features

- **Intelligent Query Routing**: ML-based router that selects the best model for each query
- **Multiple LLM Support**: Integrates with Ollama for local model inference (Llama, Mistral, Gemma, etc.)
- **Real-time Chat Interface**: Beautiful, responsive chat UI with routing transparency
- **User Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Dashboard Analytics**: Monitor routing metrics, model usage, and system health
- **Settings Management**: Customize themes, profiles, and preferences
- **Model Showcase**: Browse available AI models and their capabilities

## 🏗️ Architecture

### Backend (FastAPI)
- **API Server**: FastAPI with async support
- **Database**: PostgreSQL with SQLModel ORM
- **Caching**: Redis for session management
- **ML Router**: RandomForest classifier with sentence embeddings
- **Worker**: Ollama integration for LLM inference

### Frontend (React)
- **Framework**: React 19 with React Router 7
- **Build Tool**: Vite
- **Styling**: Custom CSS with theme support
- **State Management**: React hooks + localStorage

## 📋 Prerequisites

- **Python 3.9+**
- **Node.js 18+**
- **PostgreSQL 15+**
- **Redis 7+**
- **Ollama** (for local LLM inference)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd <repo-name>
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
# Important: Change JWT_SECRET in production!

# Run database migrations (if using Alembic)
# alembic upgrade head

# Start the API server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

### 4. Install Ollama Models

```bash
# Install Ollama from https://ollama.ai

# Pull required models
ollama pull llama3:8b
ollama pull mistral:7b
ollama pull llama3:70b
ollama pull codellama:7b

# Verify Ollama is running
curl http://localhost:11434/api/generate
```

### 5. Setup PostgreSQL

```bash
# Create database
createdb fyp_db

# Or using psql
psql -U postgres
CREATE DATABASE fyp_db;
CREATE USER fyp WITH PASSWORD 'fyp_pass';
GRANT ALL PRIVILEGES ON DATABASE fyp_db TO fyp;
```

### 6. Start Redis

```bash
# Using Docker
docker run -d -p 6379:6379 redis:7

# Or install locally
redis-server
```

## 🐳 Docker Deployment

```bash
cd backend/docker
docker-compose up -d
```

This will start:
- API server (port 8000)
- Worker service (port 9000)
- PostgreSQL (port 5432)
- Redis (port 6379)

## 📁 Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/           # API routes
│   │   │   ├── auth.py    # Authentication endpoints
│   │   │   ├── routes.py  # Query routing endpoints
│   │   ├── db/            # Database models and CRUD
│   │   ├── services/      # Business logic
│   │   │   ├── auth_service.py      # JWT & password hashing
│   │   │   ├── embeddings.py        # Text embeddings
│   │   │   ├── router_model.py      # ML routing logic
│   │   │   ├── worker_client.py     # Ollama integration
│   │   │   ├── user_service.py      # User management
│   │   ├── config.py      # Configuration management
│   │   ├── main.py        # FastAPI app entry point
│   ├── scripts/           # Training scripts
│   ├── docker/            # Docker configuration
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   ├── pages/         # Page components
│   │   │   ├── Auth.jsx   # Login/Signup
│   │   │   ├── Chat.jsx   # Main chat interface
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── Agents.jsx
│   │   │   ├── Home.jsx
│   │   ├── utils/         # Utility functions
│   │   │   ├── api.js     # API client
│   │   │   ├── auth.js    # Auth helpers
│   │   ├── config/        # Configuration
│   │   │   ├── api.js     # API endpoints
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 🔧 Configuration

### Backend Environment Variables

```env
# Database
DATABASE_URL=postgresql+psycopg2://fyp:fyp_pass@localhost:5432/fyp_db
REDIS_URL=redis://localhost:6379/0

# Router
ROUTER_MODEL_PATH=models/router.joblib
SENTENCE_TRANSFORMER_MODEL=all-MiniLM-L6-v2

# Ollama
OLLAMA_URL=http://localhost:11434/api/generate

# Model Mapping
MINI_MODEL=llama3:8b
MEDIUM_MODEL=mistral:7b
BIG_MODEL=llama3:70b
CODE_MODEL=codellama:7b

# API
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]

# Auth (CHANGE IN PRODUCTION!)
JWT_SECRET=your-secret-key-change-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
```

### Frontend Environment Variables

```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=TAZAFA
VITE_APP_VERSION=1.0.0
```

## 🎨 Features Overview

### 1. Authentication
- Secure signup/login with JWT tokens
- Password hashing with bcrypt
- Token-based session management
- Protected routes

### 2. Chat Interface
- Real-time query processing
- Model routing transparency
- Response time tracking
- Domain and complexity analysis
- Chat history (coming soon)

### 3. Dashboard
- System health monitoring
- API status checks
- Model availability overview
- Routing logic explanation

### 4. Settings
- Profile management
- Theme customization (light/dark)
- Accent color selection
- Notification preferences

### 5. Model Showcase
- Browse available AI models
- View model capabilities
- Understand routing logic

## 🧠 Router Training

To train the ML router model:

```bash
cd backend/scripts

# Build dataset from query logs
python build_dataset.py

# Train the router
python train_router.py

# Model will be saved to models/router.joblib
```

## 🔒 Security Notes

⚠️ **Important for Production:**

1. Change `JWT_SECRET` in `.env` to a strong random string
2. Use HTTPS for all API communication
3. Set up proper CORS origins
4. Use environment-specific database credentials
5. Enable rate limiting on API endpoints
6. Implement proper logging and monitoring

## 🐛 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `pg_isready`
- Check Redis is running: `redis-cli ping`
- Verify Python dependencies: `pip list`

### Frontend can't connect to backend
- Check backend is running on port 8000
- Verify CORS settings in `backend/app/config.py`
- Check `.env` file has correct `VITE_API_URL`

### Ollama errors
- Verify Ollama is running: `ollama list`
- Check models are installed: `ollama pull llama3:8b`
- Test Ollama API: `curl http://localhost:11434/api/generate`

### Router model not found
- The system will use fallback routing rules
- Train the model using `scripts/train_router.py`
- Ensure `ROUTER_MODEL_PATH` points to valid `.joblib` file

## 📝 API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

[Your License Here]

## 🙏 Acknowledgments

- FastAPI for the excellent web framework
- Ollama for local LLM inference
- React team for the UI library
- Sentence Transformers for embeddings

## 📧 Contact

[Your Contact Information]

---

**Note**: This is a development setup. For production deployment, additional security measures, monitoring, and optimization are required.
