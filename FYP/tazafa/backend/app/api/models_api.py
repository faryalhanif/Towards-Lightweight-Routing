# app/api/models_api.py
# Returns the 4 models your RF was trained to route between.
from fastapi import APIRouter
from app.config import settings

models_router = APIRouter(prefix="/models", tags=["Models"])

MODEL_REGISTRY = [
    {
        "id":          settings.model_gemma,
        "name":        "Gemma 2 2B",
        "icon":        "G2",
        "description": "Google's compact model — strong general reasoning for complex queries.",
        "tags":        ["Google", "Reasoning", "Complex"],
        "complexity":  "complex",
    },
    {
        "id":          settings.model_qwen,
        "name":        "Qwen 1.5",
        "icon":        "Q",
        "description": "Alibaba's balanced model — good all-rounder for medium complexity tasks.",
        "tags":        ["Balanced", "General", "Efficient"],
        "complexity":  "medium",
    },
    {
        "id":          settings.model_qwen_coder,
        "name":        "Qwen 2.5 Coder 3B",
        "icon":        "QC",
        "description": "Specialized for code generation, debugging, and technical questions.",
        "tags":        ["Code", "Programming", "Technical"],
        "complexity":  "medium",
    },
    {
        "id":          settings.model_phi,
        "name":        "Phi-4 Mini",
        "icon":        "P4",
        "description": "Microsoft's lightweight model — fast responses for simple queries.",
        "tags":        ["Microsoft", "Fast", "Lightweight"],
        "complexity":  "simple",
    },
]


@models_router.get("/")
def list_models():
    return MODEL_REGISTRY
