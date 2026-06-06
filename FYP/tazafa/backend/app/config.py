# app/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Database — PostgreSQL (for production deployment)
    # For local dev with Docker: postgresql+psycopg2://fyp:fyp_pass@localhost:5432/fyp_db
    # For Render/Railway: set via DATABASE_URL env var
    database_url: str = "postgresql+psycopg2://fyp:fyp_pass@localhost:5432/fyp_db"
    redis_url: str = "redis://localhost:6379/0"

    # Router — paths to the two trained .pkl files
    # Method 2 (embeddings) is used at inference: embed query → RF → model name
    router_embeddings_path: str = "models/rf_embeddings.pkl"
    # Method 1 (tabular) kept for reference / offline evaluation
    router_tabular_path: str = "models/rf_tabular.pkl"

    # MiniLM — used by Method 2 at inference
    sentence_transformer_model: str = "all-MiniLM-L6-v2"

    # Ollama
    ollama_url: str = "http://localhost:11434/api/generate"

    # Ollama model names — must exactly match le_label.classes_ from training
    # Actual classes from your pkl: ['gemma2', 'phi4mini', 'qwen1.5', 'qwen_coder']
    model_gemma:      str = "gemma2"
    model_qwen:       str = "qwen1.5"
    model_qwen_coder: str = "qwen_coder"
    model_phi:        str = "phi4mini"

    # Fallback model if router fails
    fallback_model:   str = "gemma2"

    # API
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    # Add your deployed frontend URL here, e.g. https://tazafa-frontend.onrender.com
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # Auth
    jwt_secret: str = "your-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiration_hours: int = 24

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
