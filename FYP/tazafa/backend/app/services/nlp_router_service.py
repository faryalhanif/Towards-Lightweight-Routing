import re

stopwords = {
    "a","an","the","is","in","on","at","of","for","to","and","or",
    "as","by","from","that","this","it","with"
}

def clean_query(text: str):
    text = text.lower()
    text = re.sub(r"[^\w\s]", "", text)
    words = text.split()
    filtered = [w for w in words if w not in stopwords]
    return " ".join(filtered)

def token_count(text: str):
    return len(text.split())

def detect_domain(q: str):
    if "python" in q or "java" in q:
        return "programming"
    if "physics" in q or "chemistry" in q:
        return "science"
    if "model" in q or "ai" in q:
        return "ai/ml"
    return "general"

def detect_complexity(token_count: int):
    if token_count < 5:
        return "simple"
    elif token_count < 15:
        return "medium"
    return "complex"
