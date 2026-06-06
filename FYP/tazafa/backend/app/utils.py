# app/utils.py
import re

def classify_domain(text: str) -> str:
    t = text.lower()
    if any(k in t for k in ["code", "bug", "compile", "error", "javascript", "python"]):
        return "programming"
    if any(k in t for k in ["define", "explain", "what is", "who is", "history"]):
        return "general-knowledge"
    if any(k in t for k in ["summarize", "summary", "shorten"]):
        return "summarization"
    return "other"

def estimate_complexity(text: str) -> str:
    words = len(text.split())
    if words < 6:
        return "simple"
    if words < 30:
        return "medium"
    return "complex"
