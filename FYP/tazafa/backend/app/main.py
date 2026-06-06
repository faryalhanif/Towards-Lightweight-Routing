from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.auth import router as auth_router
from app.api.routes import router_api
from app.api.chat import chat_router
from app.api.models_api import models_router
from app.db.crud import init_db
from app.logger import logger

app = FastAPI(
    title="TAZAFA API",
    description="Intelligent Query Routing System",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize DB tables on startup
@app.on_event("startup")
def on_startup():
    init_db()

# Include routers
app.include_router(auth_router)
app.include_router(router_api, prefix="/api")
app.include_router(chat_router, prefix="/api")
app.include_router(models_router, prefix="/api")

@app.get("/")
def root():
    return {
        "message": "TAZAFA API",
        "version": "1.0.0",
        "status": "online"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    logger.info(f"Starting TAZAFA API on {settings.api_host}:{settings.api_port}")
    uvicorn.run(app, host=settings.api_host, port=settings.api_port)

