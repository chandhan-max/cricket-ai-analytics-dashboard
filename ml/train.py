"""
Small training script that trains a logistic regression model to predict the match winner
based on match-level features found in `public/data/ODI_Match_Data.csv`.

This is a prototype: it uses simple categorical encodings (OneHot) for teams/venue/toss
and trains a sklearn Pipeline that is saved to `ml/pipeline.joblib`.

Run:
  python -m venv .venv
  .\.venv\Scripts\Activate.ps1  # PowerShell
  pip install -r ml/requirements.txt
  python ml/train.py

Output:
  ml/pipeline.joblib

Notes:
- The seeded CSV is small and synthetic. Treat this as a demo of wiring/pipeline only.
- For production, use a larger historical dataset and add feature engineering (team ratings, recent form, pitch features).
"""

import os
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score
import joblib
import json
import re
from collections import defaultdict

DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'public', 'data', 'ODI_Match_Data.csv')
OUT_PATH = os.path.join(os.path.dirname(__file__), 'pipeline.joblib')

def load_data(path=DATA_PATH):
    df = pd.read_csv(path)
    # Normalize column names
    df.columns = [c.strip() for c in df.columns]
    # We will predict whether team1 wins (label = 1 if Winner == Team1)
    df = df.dropna(subset=['Team1', 'Team2', 'Venue', 'Winner'])
    df['label'] = (df['Winner'].astype(str).str.strip() == df['Team1'].astype(str).str.strip()).astype(int)
    # For the prototype use Team1, Team2, Venue, TossWinner, TossDecision as features
    features = ['Team1', 'Team2', 'Venue', 'TossWinner', 'TossDecision']
    X = df[features].astype(str).fillna('')

    # Try to load precomputed team stats (from seedData). If present, merge numeric features in.
    team_stats_path = os.path.join(os.path.dirname(__file__), 'team_stats.json')
    if os.path.exists(team_stats_path):
        try:
            with open(team_stats_path, 'r', encoding='utf-8') as fh:
                team_stats = json.load(fh)
        except Exception:
            team_stats = {}
    else:
        # Compute and persist team stats
        team_stats = compute_team_stats(out_path=team_stats_path)

    # For each row, add numeric features for team1 and team2
    def get_stat(team, key, default=0.0):
        try:
            return float(team_stats.get(team, {}).get(key, default))
        except Exception:
            return float(default)

    X['Team1_avg_rating'] = df['Team1'].apply(lambda t: get_stat(t, 'avg_rating', 0.0))
    X['Team2_avg_rating'] = df['Team2'].apply(lambda t: get_stat(t, 'avg_rating', 0.0))
    X['Team1_avg_recent'] = df['Team1'].apply(lambda t: get_stat(t, 'avg_recent_form', 0.0))
    X['Team2_avg_recent'] = df['Team2'].apply(lambda t: get_stat(t, 'avg_recent_form', 0.0))

    y = df['label']
    return X, y, df


def parse_seed_players(seed_path=os.path.join(os.path.dirname(__file__), '..', 'convex', 'seedData.ts')):
    """Parse the `samplePlayers` array from convex/seedData.ts into a list of dicts.
    This is a best-effort JS->JSON conversion suitable for the seeded file format used here.
    """
    if not os.path.exists(seed_path):
        return []
    text = open(seed_path, 'r', encoding='utf-8').read()
    start = text.find('const samplePlayers = [')
    if start == -1:
        return []
    start = text.find('[', start)
    end = text.find('];', start)
    if end == -1:
        return []
    arr_text = text[start:end+1]

    # Replace JS undefined with null
    arr_text = arr_text.replace('undefined', 'null')

    # Quote object keys (heuristic for this file) and normalize quotes
    arr_text = re.sub(r"(\b[\w]+)\s*:", r'"\1":', arr_text)
    arr_text = arr_text.replace("'", '"')

    try:
        players = json.loads(arr_text)
    except Exception:
        return []
    return players


def calculate_player_rating(player: dict) -> float:
    # Re-implement the JS rating logic from seedData.ts so we can compute numeric team features
    rating = 0.0
    # Batting contribution (40%)
    batting = player.get('battingStats') or {}
    batting_avg = float(batting.get('average') or 0)
    strike = float(batting.get('strikeRate') or 0)
    centuries = float(batting.get('centuries') or 0)
    fifties = float(batting.get('fifties') or 0)
    batting_score = (batting_avg * 0.4) + (strike * 0.3) + (centuries * 5) + (fifties * 2)
    rating += batting_score * 0.4

    # Bowling contribution (30% if bowler)
    bowling = player.get('bowlingStats')
    role = player.get('role', '')
    if bowling and role != 'batsman':
        bowling_avg = float(bowling.get('average') or 50)
        econ = float(bowling.get('economy') or 6)
        wickets = float(bowling.get('wickets') or 0)
        bowling_score = (50 - bowling_avg) + (6 - econ) * 5 + (wickets * 0.1)
        rating += max(0, bowling_score) * 0.3

    # Recent form (20%)
    recent = player.get('recentForm') or []
    try:
        recent_avg = float(sum(recent) / len(recent)) if len(recent) else 0.0
    except Exception:
        recent_avg = 0.0
    rating += recent_avg * 0.2

    # Fielding (10%)
    field = player.get('fieldingStats') or {}
    catches = float(field.get('catches') or 0)
    runouts = float(field.get('runOuts') or field.get('runOuts') or 0)
    fielding_score = (catches * 2) + (runouts * 3)
    rating += fielding_score * 0.1

    return max(0.0, min(100.0, rating))


def compute_team_stats(seed_path=None, out_path=None):
    players = parse_seed_players(seed_path or os.path.join(os.path.dirname(__file__), '..', 'convex', 'seedData.ts'))
    teams = defaultdict(lambda: {
        'ratings': [],
        'recent_avgs': [],
        'batsman': 0,
        'bowler': 0,
        'allrounder': 0
    })

    for p in players:
        team = p.get('team') or 'Unknown'
        rating = calculate_player_rating(p)
        teams[team]['ratings'].append(rating)
        recent = p.get('recentForm') or []
        try:
            teams[team]['recent_avgs'].append(sum(recent) / len(recent))
        except Exception:
            teams[team]['recent_avgs'].append(0.0)
        r = (p.get('role') or '').lower()
        if 'batsman' in r:
            teams[team]['batsman'] += 1
        elif 'bowler' in r:
            teams[team]['bowler'] += 1
        elif 'all' in r or 'all-rounder' in r:
            teams[team]['allrounder'] += 1

    team_stats = {}
    for team, v in teams.items():
        avg_rating = sum(v['ratings']) / len(v['ratings']) if v['ratings'] else 0.0
        avg_recent = sum(v['recent_avgs']) / len(v['recent_avgs']) if v['recent_avgs'] else 0.0
        team_stats[team] = {
            'avg_rating': avg_rating,
            'avg_recent_form': avg_recent,
            'num_batsmen': v['batsman'],
            'num_bowlers': v['bowler'],
            'num_allrounders': v['allrounder']
        }

    if out_path:
        try:
            with open(out_path, 'w', encoding='utf-8') as fh:
                json.dump(team_stats, fh, indent=2)
        except Exception:
            pass

    return team_stats


def build_and_train():
    X, y, df = load_data()

    # Simple train/test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)

    cat_features = ['Team1', 'Team2', 'Venue', 'TossWinner', 'TossDecision']

    # Create OneHotEncoder in a version-compatible way: newer sklearn uses `sparse_output`,
    # older versions use `sparse`. Try the new arg first and fall back if it raises TypeError.
    try:
        ohe = OneHotEncoder(handle_unknown='ignore', sparse_output=False)
    except TypeError:
        ohe = OneHotEncoder(handle_unknown='ignore', sparse=False)

    # Keep numeric features as passthrough so they are available to the classifier.
    preproc = ColumnTransformer([
        ('cat', ohe, cat_features)
    ], remainder='passthrough')

    clf = Pipeline([
        ('pre', preproc),
        ('logreg', LogisticRegression(max_iter=1000))
    ])

    clf.fit(X_train, y_train)

    preds = clf.predict(X_test)
    probs = clf.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test, preds)
    try:
        auc = roc_auc_score(y_test, probs)
    except Exception:
        auc = float('nan')

    print(f"Trained logistic regression. Test accuracy: {acc:.3f}, AUC: {auc:.3f}")

    # Save pipeline
    joblib.dump(clf, OUT_PATH)
    print(f"Saved pipeline to {OUT_PATH}")

    # Save the training data sample for reference
    sample_out = os.path.join(os.path.dirname(__file__), 'training_sample.csv')
    df.to_csv(sample_out, index=False)
    print(f"Saved training sample to {sample_out}")


if __name__ == '__main__':
    build_and_train()
