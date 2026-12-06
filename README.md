# Gradefold

Gradefold is a semester forecast tool for GTU engineering students. Adjust academic marks, study habits and profile details to explore an estimated final percentage and a predicted outcome of **Pass** or **At Risk**. The example values are editable, and reset restores them. Inputs stay in the browser.

## Run the website

From the repository root, run `python -m http.server 8000 --directory public`, then open `http://localhost:8000`. The site uses native JavaScript modules and has no build step. Vercel serves the `public` directory.

## How predictions work

The original scikit-learn pipelines were trained on synthetic student records. Linear regression estimates final percentage. A separate binary logistic regression estimates the outcome. Both consume the same 13 fields, including branch, prior CGPA, internal marks, attendance and study hours. Treat results as exploratory demonstrations.

The browser uses fitted coefficients, category order and class labels exported to `public/model.json`. To regenerate the file after updating the trusted model artifacts, install the Python dependencies in `requirements.txt` with the training version of scikit-learn (1.9.1 for the supplied artifacts), then run `python scripts/export_models.py`. The original training notebook and Python interface are also available. Run `python app.py` from the repository root to open the Gradio version.
