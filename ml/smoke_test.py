"""Simple smoke test: load saved pipeline and team_stats, run a single predict call.

Usage:
  python ml/smoke_test.py

Exits with 0 on success, non-zero on failure.
"""
import os
import sys
import joblib
import json
import pandas as pd

ROOT = os.path.dirname(__file__)
MODEL_PATH = os.path.join(ROOT, 'pipeline.joblib')
TEAM_STATS_PATH = os.path.join(ROOT, 'team_stats.json')

def load_team_stats():
    if os.path.exists(TEAM_STATS_PATH):
        try:
            with open(TEAM_STATS_PATH, 'r', encoding='utf-8') as fh:
                return json.load(fh)
        except Exception as e:
            print('Failed to load team_stats.json:', e)
            return {}
    return {}

def get_stat(team_stats, team, key, default=0.0):
    try:
        return float(team_stats.get(team, {}).get(key, default))
    except Exception:
        return float(default)

def main():
    if not os.path.exists(MODEL_PATH):
        print('Model not found at', MODEL_PATH)
        sys.exit(2)

    model = joblib.load(MODEL_PATH)
    team_stats = load_team_stats()

    # Build a canonical test row
    Team1 = 'India'
    Team2 = 'Australia'
    row = {
        'Team1': Team1,
        'Team2': Team2,
        'Venue': 'MCG',
        'TossWinner': Team1,
        'TossDecision': 'Bat',
        'Team1_avg_rating': get_stat(team_stats, Team1, 'avg_rating', 0.0),
        'Team2_avg_rating': get_stat(team_stats, Team2, 'avg_rating', 0.0),
        'Team1_avg_recent': get_stat(team_stats, Team1, 'avg_recent_form', 0.0),
        'Team2_avg_recent': get_stat(team_stats, Team2, 'avg_recent_form', 0.0),
    }

    X = pd.DataFrame([row])

    try:
        probs = model.predict_proba(X)[0]
        pred = model.predict(X)[0]
    except Exception as e:
        print('Model prediction failed:', e)
        sys.exit(3)

    prob = float(probs[1]) if len(probs) > 1 else float(probs[0])
    predictedWinner = Team1 if pred == 1 else Team2

    # Basic sanity checks
    if not (0.0 <= prob <= 1.0):
        print('Probability out of range:', prob)
        sys.exit(4)
    if predictedWinner not in (Team1, Team2):
        print('Predicted winner invalid:', predictedWinner)
        sys.exit(5)

    print('Smoke test passed')
    print('predictedWinner=', predictedWinner, 'probability=', prob)
    sys.exit(0)

if __name__ == '__main__':
    main()
