ML prototype

This folder contains a minimal prototype for training and serving a match prediction model.

Files:
- `train.py` - trains a scikit-learn Pipeline (OneHotEncoder + LogisticRegression) using `public/data/ODI_Match_Data.csv` and writes `pipeline.joblib`.
- `inference/app.py` - FastAPI app that loads `pipeline.joblib` and exposes POST /predict.
- `requirements.txt` - Python deps.
- `Dockerfile` - container for the inference app.

Quick local run (PowerShell):

# create venv
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r ml/requirements.txt

# train model
python ml/train.py

# run server
uvicorn ml.inference.app:app --reload --port 8000

# test
curl -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d "{\"Team1\":\"India\",\"Team2\":\"Australia\",\"Venue\":\"MCG\",\"TossWinner\":\"India\",\"TossDecision\":\"Bat\"}"

Notes:
- This is a demo. Use real historical match-level data and feature engineering for production models.
