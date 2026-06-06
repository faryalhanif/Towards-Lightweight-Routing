from fastapi import APIRouter
from pydantic import BaseModel

from app.services.nlp_router_service import (
    clean_query, token_count, detect_domain, detect_complexity
)
from app.services.models_service import route_model, generate_response

router = APIRouter(prefix="/query", tags=["Query"])

class QueryRequest(BaseModel):
    query: str

@router.post("/")
def process_query(data: QueryRequest):
    original = data.query

    cleaned = clean_query(original)
    tokens = token_count(cleaned)
    domain = detect_domain(cleaned)
    complexity = detect_complexity(tokens)

    model = route_model(tokens, domain, complexity)
    final_answer = generate_response(model, cleaned)

    return {
        "original": original,
        "cleaned": cleaned,
        "tokenCount": tokens,
        "domain": domain,
        "complexity": complexity,
        "modelUsed": model,
        "response": final_answer
    }
