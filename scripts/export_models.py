"""Export the fitted ScoreSync linear pipelines for Gradefold's browser UI."""
import json
from pathlib import Path

import joblib
import numpy as np

root = Path(__file__).resolve().parents[1]
export = {}
for kind in ("regression", "classification"):
    pipeline = joblib.load(root / "models" / f"scoresync_{kind}.pkl")
    prep = pipeline.named_steps["preprocessor"]
    _, encoder, categorical = prep.transformers_[0]
    _, _, numeric = prep.transformers_[1]
    schema = {
        "categories": {key: values.tolist() for key, values in zip(categorical, encoder.categories_, strict=True)},
        "numeric": list(numeric),
    }
    if "schema" in export and export["schema"] != schema:
        raise ValueError("The two pipelines require different feature encodings")
    export["schema"] = schema
    estimator = pipeline.named_steps["model"]
    export[kind] = {
        "weights": estimator.coef_.ravel().tolist(),
        "bias": np.asarray(estimator.intercept_).item(),
    }
    if kind == "classification":
        export[kind]["labels"] = estimator.classes_.tolist()

(root / "public" / "model.json").write_text(json.dumps(export, indent=2) + "\n")
