# scripts/train_router.py
#
# Retraining script — mirrors the notebook that produced rf_embeddings.pkl.
#
# Dataset CSV expected columns:
#   embeddings, domain, complexity, best_model
#   (embeddings column is a stringified list, e.g. "[0.12, -0.34, ...]")
#
# Feature vector (Method 2 — used at inference):
#   [emb_0 … emb_383,  domain_int,  complexity_int]  →  386 features
#
# Output: models/rf_embeddings.pkl
#
# Run from backend/ directory:
#   python scripts/train_router.py

import os
import pickle
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, f1_score

DATA_PATH  = "dataset_with_labels.csv"
MODEL_DIR  = "models"
OUT_PATH   = os.path.join(MODEL_DIR, "rf_embeddings.pkl")
os.makedirs(MODEL_DIR, exist_ok=True)


def parse_embedding(x):
    x = str(x).strip("[]")
    return np.fromstring(x.replace(",", " "), sep=" ")


def main():
    print(f"Loading dataset from {DATA_PATH} ...")
    df = pd.read_csv(DATA_PATH)
    print(f"  {len(df)} rows loaded")
    print("Label distribution:")
    print(df["best_model"].value_counts())

    # Parse embeddings
    df["embeddings_parsed"] = df["embeddings"].apply(parse_embedding)
    dims = df["embeddings_parsed"].apply(len)
    assert dims.min() == dims.max() == 384, f"Expected 384-dim embeddings, got {dims.min()}–{dims.max()}"
    embedding_matrix = np.vstack(df["embeddings_parsed"].values)

    # Encode categoricals
    le_domain     = LabelEncoder()
    le_complexity = LabelEncoder()
    le_label      = LabelEncoder()

    domain_enc     = le_domain.fit_transform(df["domain"]).reshape(-1, 1)
    complexity_enc = le_complexity.fit_transform(df["complexity"]).reshape(-1, 1)

    # Feature matrix: [emb(384), domain_int, complexity_int]
    X = np.hstack([embedding_matrix, domain_enc, complexity_enc])
    y = le_label.fit_transform(df["best_model"])

    print(f"\nFeature matrix: {X.shape}")
    print(f"Classes: {list(le_label.classes_)}")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print("\nTraining Random Forest (Method 2 — Embeddings) ...")
    rf = RandomForestClassifier(
        n_estimators=300,
        max_depth=15,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )
    rf.fit(X_train, y_train)

    y_pred = rf.predict(X_test)
    print(f"\nTest Accuracy: {(y_pred == y_test).mean():.4f}")
    print(classification_report(y_test, y_pred, target_names=le_label.classes_))

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(rf, X, y, cv=cv, scoring="f1_weighted")
    print(f"5-Fold CV weighted F1: {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

    # Save in the same format as the notebook
    bundle = {
        "model":         rf,
        "le_domain":     le_domain,
        "le_complexity": le_complexity,
        "le_label":      le_label,
    }
    with open(OUT_PATH, "wb") as f:
        pickle.dump(bundle, f)

    print(f"\nSaved → {OUT_PATH}")


if __name__ == "__main__":
    main()
