# app/api/routes.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.embeddings import embed_text
from app.services.router_model import router
from app.services.worker_client import call_worker
from app.services.evaluator import simple_score
from app.utils import classify_domain, estimate_complexity
from app.db.crud import save_query, save_model_response
from app.db.models import Query, ModelResponse
from app.logger import logger
from typing import Optional

router_api = APIRouter()


class QueryIn(BaseModel):
    text: str
    user_id: Optional[str] = None
    session_id: Optional[int] = None
    exclude_model: Optional[str] = None   # legacy single exclusion
    exclude_models: Optional[list] = []   # all previously tried models


class FeedbackIn(BaseModel):
    query_id: int
    model_id: str
    rating: float
    comment: Optional[str] = None


@router_api.post("/query")
async def query_endpoint(payload: QueryIn):
    text = payload.text

    try:
        # ── Step 1: Save raw query ────────────────────────────────────────────
        q = Query(user_id=payload.user_id, session_id=payload.session_id, text=text)
        q = save_query(q)

        # ── Step 2: Embed (MiniLM → 384-dim) ─────────────────────────────────
        embedding = embed_text(text)

        # ── Step 3: Domain + complexity ───────────────────────────────────────
        domain     = classify_domain(text)
        complexity = estimate_complexity(text)

        # Persist enriched query
        q.embedding  = embedding          # flat list[float]
        q.domain     = domain
        q.complexity = complexity
        save_query(q)

        # ── Step 4: RF router → Ollama model name ─────────────────────────────
        # Merge exclude_model + exclude_models into one list
        excluded = list(set(filter(None, (payload.exclude_models or []) + ([payload.exclude_model] if payload.exclude_model else []))))
        route        = router.predict(embedding, domain, complexity, exclude_models=excluded)
        chosen_model = route["model_id"]
        confidence   = route.get("confidence")
        steps        = route.get("steps", [])

        logger.info("Routing query_id=%s → %s (conf=%s)", q.id, chosen_model, confidence)

        # ── Step 5: Call Ollama ───────────────────────────────────────────────
        worker_result = await call_worker(text, model_name=chosen_model)

        # ── Step 6: Score + persist response ─────────────────────────────────
        score = simple_score(text, worker_result["text"])

        resp = ModelResponse(
            query_id=q.id,
            model_id=chosen_model,
            response_text=worker_result["text"],
            response_time=worker_result.get("response_time") or 0.0,
            cpu=worker_result.get("cpu"),
            gpu=worker_result.get("gpu"),
            score=score,
        )
        save_model_response(resp)

        # Add the final "response received" step
        steps.append({
            "step": 6,
            "name": "Response Received",
            "detail": f"Answered in {round(worker_result.get('response_time') or 0, 2)}s · score {score}",
        })

        return {
            "query_id":     q.id,
            "response":     worker_result["text"],
            "score":        score,
            "model_used":   chosen_model,
            "response_time": worker_result.get("response_time"),
            "complexity":   complexity,
            "domain":       domain,
            "explanation": {
                "chosen_model": chosen_model,
                "confidence":   confidence,
                "reason":       f"domain={domain}, complexity={complexity}",
            },
            "steps": steps,
        }

    except Exception as e:
        logger.error("Query processing error: %s", e)
        raise HTTPException(status_code=500, detail=f"Query processing failed: {str(e)}")


@router_api.post("/feedback")
def feedback_endpoint(payload: FeedbackIn):
    logger.info(
        "Feedback: query_id=%s model=%s rating=%s",
        payload.query_id, payload.model_id, payload.rating,
    )
    return {"ok": True}
