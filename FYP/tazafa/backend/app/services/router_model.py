# app/services/router_model.py
#
# Loads rf_embeddings.pkl which was saved as:
#   pickle.dump({
#       'model':         rf_emb,
#       'le_domain':     le_domain2,
#       'le_complexity': le_complexity2,
#       'le_label':      le_label2,
#   }, f)
#
# Feature vector at inference (must match training exactly):
#   [emb_0 … emb_383,  domain_int,  complexity_int]  →  386 features
#
# le_label.classes_ = ['gemma2:2b', 'phi4mini', 'qwen1.5', 'qwen2.5-coder:3b']
# (alphabetical order assigned by LabelEncoder)

import pickle
import numpy as np
from app.config import settings
from app.logger import logger
import os


class Router:
    def __init__(self):
        self.model         = None
        self.le_domain     = None
        self.le_complexity = None
        self.le_label      = None
        self._load()

    def _load(self):
        path = settings.router_embeddings_path
        if not os.path.exists(path):
            logger.warning(
                "Router model not found at '%s'. Using rule-based fallback until "
                "you place rf_embeddings.pkl in the models/ folder.", path
            )
            return
        try:
            with open(path, "rb") as f:
                bundle = pickle.load(f)
            self.model         = bundle["model"]
            self.le_domain     = bundle["le_domain"]
            self.le_complexity = bundle["le_complexity"]
            self.le_label      = bundle["le_label"]
            logger.info(
                "Loaded RF router from '%s'. Classes: %s",
                path, list(self.le_label.classes_)
            )
        except Exception as e:
            logger.error("Failed to load router model: %s", e)

    def _encode_domain(self, domain: str) -> float:
        """Encode domain using the same LabelEncoder fitted at training time."""
        try:
            return float(self.le_domain.transform([domain])[0])
        except ValueError:
            # Unseen domain — use the most common class index (0)
            logger.warning("Unseen domain '%s', defaulting to 0", domain)
            return 0.0

    def _encode_complexity(self, complexity: str) -> float:
        """Encode complexity using the same LabelEncoder fitted at training time."""
        try:
            return float(self.le_complexity.transform([complexity])[0])
        except ValueError:
            logger.warning("Unseen complexity '%s', defaulting to 0", complexity)
            return 0.0

    def predict(self, embedding: list[float], domain: str, complexity: str, exclude_models: list = None) -> dict:
        """
        Returns:
          {
            'model_id':   str,          # exact Ollama model name
            'confidence': float | None,
            'steps':      list[dict]    # pipeline trace shown in the UI
          }
        """
        steps = [
            {"step": 1, "name": "Embed Query",
             "detail": f"MiniLM → {len(embedding)}-dim vector"},
            {"step": 2, "name": "Classify Domain",
             "detail": f"domain = {domain}"},
            {"step": 3, "name": "Estimate Complexity",
             "detail": f"complexity = {complexity}"},
        ]

        excluded = set(exclude_models or [])

        # ── Hardcoded routing rules (take priority over RF) ───────────────────
        # Rule 1: code domain → always qwen_coder regardless of complexity
        # Rule 2: simple + general-knowledge → phi4mini
        hardcoded = None
        rule_reason = None

        if domain == "programming" and settings.model_qwen_coder not in excluded:
            hardcoded   = settings.model_qwen_coder
            rule_reason = f"code domain → always routed to {settings.model_qwen_coder}"
        elif complexity == "simple" and domain in ("general-knowledge", "other") and settings.model_phi not in excluded:
            hardcoded   = settings.model_phi
            rule_reason = f"simple + general domain → routed to {settings.model_phi}"

        if hardcoded:
            steps.append({
                "step": 4,
                "name": "Hardcoded Rule",
                "detail": rule_reason,
            })
            steps.append({
                "step": 5,
                "name": "Send to Ollama",
                "detail": f"Calling {hardcoded} via Ollama API",
            })
            return {"model_id": hardcoded, "confidence": 1.0, "steps": steps}
        # ─────────────────────────────────────────────────────────────────────

        if self.model is not None:
            # Build 394-feature vector to match training:
            # [emb(384), domain_int, complexity_int, 4 judge scores, 4 time scores]
            # Judge/time scores are unknown at inference → use 0.5 (mid-range of 0-1 norm)
            N = 384
            emb = np.array(
                embedding[:N] + [0.0] * max(0, N - len(embedding)),
                dtype=np.float32
            )
            domain_int     = self._encode_domain(domain)
            complexity_int = self._encode_complexity(complexity)

            # 8 placeholder scores (4 judge + 4 time), all 0.5
            placeholder_scores = [0.5] * 8

            X = np.concatenate([
                emb,
                [domain_int, complexity_int],
                placeholder_scores
            ]).reshape(1, -1)  # shape (1, 394)

            raw_pred   = self.model.predict(X)[0]
            model_name = str(self.le_label.inverse_transform([raw_pred])[0])

            # If this model was already tried, pick next best from probability ranking
            if model_name in excluded:
                probas = self.model.predict_proba(X)[0]
                sorted_models = [
                    str(self.le_label.inverse_transform([i])[0])
                    for i in np.argsort(probas)[::-1]
                ]
                for candidate in sorted_models:
                    if candidate not in excluded:
                        model_name = candidate
                        break

            confidence = None
            if hasattr(self.model, "predict_proba"):
                confidence = float(max(self.model.predict_proba(X)[0]))

            steps.append({
                "step": 4,
                "name": "Random Forest Router",
                "detail": (
                    f"394 features → RF predicts '{model_name}'"
                    + (f" (conf {round(confidence * 100)}%)" if confidence else "")
                ),
            })
            steps.append({
                "step": 5,
                "name": "Send to Ollama",
                "detail": f"Calling {model_name} via Ollama API",
            })

            return {"model_id": model_name, "confidence": confidence, "steps": steps}

        # ── Rule-based fallback (model file not loaded yet) ──────────────────
        all_fallbacks = [settings.model_gemma, settings.model_qwen_coder, settings.model_qwen, settings.model_phi]
        
        # Pick first fallback not already tried
        preferred = settings.model_gemma if complexity == "complex" else \
                    settings.model_qwen_coder if domain == "programming" else \
                    settings.model_phi if complexity == "simple" else settings.model_qwen

        fallback = preferred
        if fallback in excluded:
            for m in all_fallbacks:
                if m not in excluded:
                    fallback = m
                    break

        steps.append({
            "step": 4,
            "name": "Rule-based Fallback",
            "detail": f"rf_embeddings.pkl not loaded — routed to '{fallback}' by rules",
        })
        steps.append({
            "step": 5,
            "name": "Send to Ollama",
            "detail": f"Calling {fallback} via Ollama API",
        })

        return {"model_id": fallback, "confidence": None, "steps": steps}


router = Router()
