# app/services/worker_client.py
#
# Maps RF router output labels → actual Ollama model tags installed in WSL.
# RF classes: ['gemma2', 'phi4mini', 'qwen1.5', 'qwen_coder']
# Ollama tags: gemma2:2b, phi4-mini, qwen2.5:1.5b, qwen2.5-coder:3b

import time
import httpx
from app.logger import logger
from app.config import settings

OLLAMA_URL = settings.ollama_url

# RF label → exact Ollama tag from `ollama list`
LABEL_TO_OLLAMA = {
    "gemma2":    "gemma2:2b",
    "phi4mini":  "phi4-mini",
    "qwen1.5":   "qwen2.5:1.5b",
    "qwen_coder": "qwen2.5-coder:3b",
}


async def call_worker(prompt: str, model_name: str = None) -> dict:
    if not model_name:
        model_name = settings.fallback_model

    # Translate RF label to actual Ollama tag
    ollama_tag = LABEL_TO_OLLAMA.get(model_name, model_name)

    start = time.time()

    try:
        async with httpx.AsyncClient(timeout=300.0) as client:
            resp = await client.post(
                OLLAMA_URL,
                json={"model": ollama_tag, "prompt": prompt, "stream": False},
            )
            resp.raise_for_status()
            data = resp.json()

    except Exception as e:
        logger.error("Ollama call failed (model=%s tag=%s): %s", model_name, ollama_tag, e)
        return {
            "text": f"Error: could not reach Ollama with model '{ollama_tag}'. "
                    f"Make sure Ollama is running and the model is pulled.",
            "response_time": None,
            "cpu": None,
            "gpu": None,
        }

    return {
        "text":          data.get("response", ""),
        "response_time": round(time.time() - start, 3),
        "cpu":           None,
        "gpu":           None,
    }
