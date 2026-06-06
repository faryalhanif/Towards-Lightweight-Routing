# worker/worker_app.py
from fastapi import FastAPI
from pydantic import BaseModel
import time

app = FastAPI(title="Mock Worker")

class In(BaseModel):
    prompt: str

@app.post("/infer")
def infer(payload: In):
    # Simulate compute time
    time.sleep(0.3)
    p = payload.prompt.strip()
    # Simple deterministic response for demo
    if p.lower().startswith("hello"):
        text = "Hello! This is a friendly response from mock worker."
    elif "code" in p.lower() or "bug" in p.lower():
        text = "I see you have a programming question. Here's a tip: check variable names and stack trace."
    else:
        text = f"Mock answer for: {p[:80]}..."
    return {"text": text, "tokens": len(text.split())}
