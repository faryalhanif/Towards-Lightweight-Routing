# scripts/build_dataset.py
import csv
from app.services.embeddings import embed_text
from app.utils import classify_domain, estimate_complexity

SAMPLES = [
    ("Hello", "mini-model"),
    ("Summarize this paragraph about biology", "mini-model"),
    ("Fix this python code error: IndexError", "big-model"),
    ("Design a full database schema for ecommerce site", "big-model"),
    ("What is photosynthesis?", "mini-model"),
    ("Write a production-ready docker-compose for microservices", "big-model"),
]

OUT = "dataset.csv"

def featurize(text):
    emb = embed_text(text)
    domain = classify_domain(text)
    complexity = estimate_complexity(text)
    emb_first32 = emb[:32] + [0.0]*max(0, 32-len(emb))
    feat = emb_first32 + [0.0 if domain=="other" else 1.0, 0.0 if complexity=="simple" else (0.5 if complexity=="medium" else 1.0)]
    return feat

def main():
    with open(OUT, "w", newline="") as f:
        writer = csv.writer(f)
        # header dims 0..31, domain, complexity, label
        header = [f"f{i}" for i in range(32)] + ["domain_feat", "complexity_feat", "label"]
        writer.writerow(header)
        for text, label in SAMPLES:
            feat = featurize(text)
            writer.writerow(feat + [label])
    print("Wrote dataset.csv")

if __name__ == "__main__":
    main()
