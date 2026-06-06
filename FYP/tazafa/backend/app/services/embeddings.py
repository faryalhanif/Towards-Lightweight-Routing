# app/services/embeddings.py
from app.config import settings
from sentence_transformers import SentenceTransformer
from app.logger import logger

# Load once
try:
    model = SentenceTransformer(settings.sentence_transformer_model)
    logger.info("Loaded sentence-transformer model")
except Exception as e:
    logger.warning("Could not load sentence-transformers model, embedding will fail: %s", e)
    model = None

def embed_text(text: str) -> list[float]:
    """
    Convert text -> vector (list of floats).
    If model is not available, returns an empty vector.
    """
    if model is None:
        return []
    vec = model.encode(text, show_progress_bar=False)
    return vec.tolist()
