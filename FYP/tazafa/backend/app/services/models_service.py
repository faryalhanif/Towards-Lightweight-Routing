import time
import ollama

def route_model(tokens, domain, complexity):
    if complexity == "complex" or tokens > 15:
        return "gemma:2b"
    return "qwen2.5:1.5b"

def generate_response(model_name, query, complexity="medium", domain="general"):
    start_time = time.time()
    try:
        response = ollama.chat(
            model=model_name,
            messages=[{"role": "user", "content": query}]
        )
        text = response["message"]["content"]
    except Exception as e:
        text = f"Model error: {str(e)}"

    elapsed = round(time.time() - start_time, 2)

    return {
        "text": text,
        "complexity": complexity,
        "domain": domain,
        "reason": f"Routed to {model_name} based on routing rules",
        "time": elapsed
    }
