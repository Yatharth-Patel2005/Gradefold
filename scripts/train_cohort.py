"""Train and evaluate the university course grade model using UCI dataset 856."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from urllib.request import urlopen

import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.model_selection import LeaveOneGroupOut

URL = "https://archive.ics.uci.edu/static/public/856/higher+education+students+performance+evaluation.zip"
SHA256 = "bbf757cd90b8312e9bfadb9192b05413f939a7c20e5f880a0d7e97064fecf557"
GRADES = ["Fail", "DD", "DC", "CC", "CB", "BB", "BA", "AA"]
FEATURES = [
    ("29", "Previous semester GPA", ["Below 2.00", "2.00–2.49", "2.50–2.99", "3.00–3.49", "Above 3.49"]),
    ("17", "Weekly study time", ["None", "Under 5 hours", "6–10 hours", "11–20 hours", "Over 20 hours"]),
    ("22", "Class attendance", ["Always", "Sometimes", "Never"]),
]
OUTPUT = Path(__file__).resolve().parents[1] / "public" / "cohort-model.json"


def grade_indices(values):
    return np.floor(np.clip(values, 0, len(GRADES) - 1) + 0.5).astype(int)


def train(data):
    x = data[[key for key, _, _ in FEATURES]].to_numpy()
    y = data["GRADE"].to_numpy(dtype=int)
    courses = data["COURSE ID"]
    if not data["STUDENT ID"].is_unique:
        raise ValueError("Repeated students require a grouped evaluation.")
    predictions = np.empty_like(y)
    baseline = np.empty_like(y)
    for fit, test in LeaveOneGroupOut().split(x, y, courses):
        model = Ridge(alpha=5).fit(x[fit], y[fit])
        predictions[test] = grade_indices(model.predict(x[test]))
        baseline[test] = grade_indices(np.median(y[fit]))
    model = Ridge(alpha=5).fit(x, y)
    fields = []
    for index, (_, label, categories) in enumerate(FEATURES):
        observed = sorted(map(int, np.unique(x[:, index])))
        fields.append({"label": label, "options": [[k, categories[k - 1]] for k in observed]})
    return {
        "grades": GRADES, "fields": fields,
        "weights": model.coef_.tolist(), "intercept": float(model.intercept_),
        "records": len(y), "courses": int(courses.nunique()),
        "modelMAE": float(np.abs(predictions - y).mean()),
        "baselineMAE": float(np.abs(baseline - y).mean()),
        "countsByGpa": {
            str(k): np.bincount(y[x[:, 0] == k], minlength=len(GRADES)).tolist()
            for k in np.unique(x[:, 0])
        },
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", type=Path, help="Optional previously downloaded UCI ZIP")
    args = parser.parse_args()
    if args.archive:
        archive = args.archive.read_bytes()
    else:
        with urlopen(URL, timeout=30) as response:
            archive = response.read()
    if hashlib.sha256(archive).hexdigest() != SHA256:
        raise ValueError("Dataset checksum changed. Review the source before training.")
    data = pd.read_csv(io.BytesIO(archive), compression="zip")
    OUTPUT.write_text(json.dumps(train(data), ensure_ascii=False, indent=2) + "\n")
