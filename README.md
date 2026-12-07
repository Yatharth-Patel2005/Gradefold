# Gradefold

[Try Gradefold](https://gradefold-gtu.vercel.app/) · Save a baseline, change internal marks from 20 to 0, and compare the two forecasts. Switch to University Records to explore actual course outcomes.

Gradefold is a semester forecast tool for GTU engineering students. Adjust academic marks, study habits and profile details to explore an estimated final percentage and a predicted outcome of **Pass** or **At Risk**. The example values are editable, and reset restores them. Inputs stay in the browser.

[![Gradefold semester forecast](https://github.com/user-attachments/assets/c4bb224c-c1fb-430a-8a2c-075b47127a40)](https://gradefold-gtu.vercel.app/)

## Run the website

From the repository root, run `python -m http.server 8000 --directory public`, then open `http://localhost:8000`. The site uses native JavaScript modules and has no build step. Vercel serves the `public` directory.

## How predictions work

The original scikit-learn pipelines were trained on synthetic student records. Linear regression estimates final percentage. A separate binary logistic regression estimates the outcome. Both consume the same 13 fields, including branch, prior CGPA, internal marks, attendance and study hours. Treat results as exploratory demonstrations.

The browser uses fitted coefficients, category order and class labels exported to `public/model.json`. To regenerate the file after updating the trusted model artifacts, install the Python dependencies in `requirements.txt` with the training version of scikit-learn (1.9.1 for the supplied artifacts), then run `python scripts/export_models.py`. The original training notebook and Python interface are also available. Run `python app.py` from the repository root to open the Gradio version.

## University records

Open `/cohort.html` or choose **University records** on the dashboard. This mode estimates course letter grades on the source scale (Fail, DD, DC, CC, CB, BB, BA, AA). It also shows observed grade counts for the selected prior-GPA band. The original GTU scenario uses its synthetic models.

The university model uses 145 student records collected in 2019 across nine courses, with previous GPA band, weekly study time band and reported class attendance as ordered inputs. Gradefold fits ridge regression (alpha 5) on ordered grade codes, clips and rounds to the nearest grade, and tests on one unseen course at a time. It reports mean absolute error in grade steps and compares against the rounded training median. The deployed model is refitted on all records after evaluation. This single-cohort evaluation does not validate GTU semester outcomes.

With the Python dependencies installed, run `python scripts/train_cohort.py` to fetch and verify the official archive and regenerate the browser model and aggregate counts. Use `--archive PATH` for a local copy of the same ZIP. Individual records are excluded from the deployed site.

Data adapted from N. Yilmaz and B. Şekeroğlu (2019), [Higher Education Students Performance Evaluation](https://doi.org/10.24432/C51G82), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The semester dashboard lets you save a baseline and compare subsequent forecasts in percentage points for the current page session.
