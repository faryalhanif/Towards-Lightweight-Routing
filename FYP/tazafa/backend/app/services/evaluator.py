# app/services/evaluator.py
def simple_score(prompt: str, response: str) -> float:
    # 0-10 score: length-based plus simple match check
    if not response:
        return 0.0
    score = min(10.0, (len(response) / 50.0) + (1.0 if prompt.split()[0].lower() in response.lower() else 0.0))
    return round(score, 2)
