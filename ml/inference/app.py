from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import os
import pandas as pd
import json

MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'pipeline.joblib')
TEAM_STATS_PATH = os.path.join(os.path.dirname(__file__), '..', 'team_stats.json')
app = FastAPI(title='Cricket AI Inference')

class PredictRequest(BaseModel):
    Team1: str
    Team2: str
    Venue: str
    TossWinner: str = ''
    TossDecision: str = ''

class PredictResponse(BaseModel):
    predictedWinner: str
    probability: float


@app.on_event('startup')
async def load_model():
    global model
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError(f"Model file not found at {MODEL_PATH}. Please run ml/train.py first.")
    model = joblib.load(MODEL_PATH)
    # Load team stats if available (used to augment inference features)
    global team_stats
    if os.path.exists(TEAM_STATS_PATH):
        try:
            with open(TEAM_STATS_PATH, 'r', encoding='utf-8') as fh:
                team_stats = json.load(fh)
        except Exception:
            team_stats = {}
    else:
        team_stats = {}


@app.post('/predict', response_model=PredictResponse)
async def predict(payload: PredictRequest):
    try:
        # Build a single-row DataFrame so sklearn ColumnTransformer / Pipeline
        # receives a 2D tabular input (not a 1D array of dicts).
        row = {
            'Team1': payload.Team1,
            'Team2': payload.Team2,
            'Venue': payload.Venue,
            'TossWinner': payload.TossWinner,
            'TossDecision': payload.TossDecision,
        }

        def get_stat(team, key, default=0.0):
            try:
                return float(team_stats.get(team, {}).get(key, default))
            except Exception:
                return float(default)

        # Augment with numeric team stats if available
        row['Team1_avg_rating'] = get_stat(payload.Team1, 'avg_rating', 0.0)
        row['Team2_avg_rating'] = get_stat(payload.Team2, 'avg_rating', 0.0)
        row['Team1_avg_recent'] = get_stat(payload.Team1, 'avg_recent_form', 0.0)
        row['Team2_avg_recent'] = get_stat(payload.Team2, 'avg_recent_form', 0.0)

        X = pd.DataFrame([row])
        proba = model.predict_proba(X)[0][1]
        pred = model.predict(X)[0]
        predictedWinner = payload.Team1 if pred == 1 else payload.Team2
        return PredictResponse(predictedWinner=predictedWinner, probability=float(proba))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
