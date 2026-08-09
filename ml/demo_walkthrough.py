"""Numeric walkthrough demo:
 - Parses `convex/seedData.ts` to extract samplePlayers, sampleMatches, and samplePitchReports
 - Computes aiRating per player (same formula as training)
 - Computes team average ratings and recent averages
 - Computes a simple heuristic team strength with home/toss bonuses and a logistic probability
 - Loads the saved sklearn pipeline (ml/pipeline.joblib) and computes the ML probability for the same match

Run:
  python ml/demo_walkthrough.py
"""
import os
import re
import json
import math
import joblib
import pandas as pd

ROOT = os.path.dirname(__file__)
SEED_PATH = os.path.join(ROOT, '..', 'convex', 'seedData.ts')
MODEL_PATH = os.path.join(ROOT, 'pipeline.joblib')
TEAM_STATS_PATH = os.path.join(ROOT, 'team_stats.json')


def parse_seed_players(seed_path=SEED_PATH):
    if not os.path.exists(seed_path):
        return [], [], []
    text = open(seed_path, 'r', encoding='utf-8').read()
    # extract samplePlayers array
    sp_start = text.find('const samplePlayers = [')
    players = []
    if sp_start != -1:
        start = text.find('[', sp_start)
        end = text.find('];', start)
        arr_text = text[start:end+1]
        arr_text = arr_text.replace('undefined', 'null')
        arr_text = re.sub(r"(\b[\w]+)\s*:", r'"\1":', arr_text)
        arr_text = arr_text.replace("'", '"')
        try:
            players = json.loads(arr_text)
        except Exception:
            players = []

    # extract sampleMatches
    mm = []
    mm_start = text.find('const sampleMatches = [')
    if mm_start != -1:
        start = text.find('[', mm_start)
        end = text.find('];', start)
        arr_text = text[start:end+1]
        arr_text = re.sub(r"(\b[\w]+)\s*:", r'"\1":', arr_text)
        arr_text = arr_text.replace("'", '"')
        try:
            mm = json.loads(arr_text)
        except Exception:
            mm = []

    # extract samplePitchReports
    pr = []
    pr_start = text.find('const samplePitchReports = [')
    if pr_start != -1:
        start = text.find('[', pr_start)
        end = text.find('];', start)
        arr_text = text[start:end+1]
        arr_text = re.sub(r"(\b[\w]+)\s*:", r'"\1":', arr_text)
        arr_text = arr_text.replace("'", '"')
        try:
            pr = json.loads(arr_text)
        except Exception:
            pr = []

    return players, mm, pr


def calculate_player_rating(player: dict) -> float:
    rating = 0.0
    batting = player.get('battingStats') or {}
    batting_avg = float(batting.get('average') or 0)
    strike = float(batting.get('strikeRate') or 0)
    centuries = float(batting.get('centuries') or 0)
    fifties = float(batting.get('fifties') or 0)
    batting_score = (batting_avg * 0.4) + (strike * 0.3) + (centuries * 5) + (fifties * 2)
    rating += batting_score * 0.4

    bowling = player.get('bowlingStats')
    role = (player.get('role') or '').lower()
    if bowling and role != 'batsman':
        bowling_avg = float(bowling.get('average') or 50)
        econ = float(bowling.get('economy') or 6)
        wickets = float(bowling.get('wickets') or 0)
        bowling_score = (50 - bowling_avg) + (6 - econ) * 5 + (wickets * 0.1)
        rating += max(0, bowling_score) * 0.3

    recent = player.get('recentForm') or []
    try:
        recent_avg = float(sum(recent) / len(recent)) if len(recent) else 0.0
    except Exception:
        recent_avg = 0.0
    rating += recent_avg * 0.2

    field = player.get('fieldingStats') or {}
    catches = float(field.get('catches') or 0)
    runouts = float(field.get('runOuts') or 0)
    fielding_score = (catches * 2) + (runouts * 3)
    rating += fielding_score * 0.1

    return max(0.0, min(100.0, rating))


def sigmoid(x):
    return 1.0 / (1.0 + math.exp(-x))


def heuristic_probability(team1_rating, team2_rating, venue, toss_winner=None, toss_decision=None, pitch_reports=None):
    # home bonus heuristics: map a few known venues -> country
    venue_map = {
        'MCG': 'Australia',
        "SCG": 'Australia',
        "Lord's": 'England',
        'Eden Gardens': 'India'
    }
    home1 = 0
    home2 = 0
    venue_owner = venue_map.get(venue, None)
    if venue_owner == 'India':
        if team1 == 'India':
            home1 = 3
        if team2 == 'India':
            home2 = 3
    if venue_owner == 'Australia':
        if team1 == 'Australia':
            home1 = 3
        if team2 == 'Australia':
            home2 = 3
    if venue_owner == 'England':
        if team1 == 'England':
            home1 = 3
        if team2 == 'England':
            home2 = 3

    # pitch favor lookup
    favor = None
    if pitch_reports:
        for p in pitch_reports:
            if p.get('venue') == venue:
                ai = p.get('aiAnalysis') or {}
                favor = ai.get('favorability')
                break

    toss1 = 0
    toss2 = 0
    if toss_winner and toss_decision and favor:
        # if toss winner chose decision matching pitch favor, small bonus
        if toss_winner == team1:
            if (toss_decision.lower() == 'bat' and favor == 'batting') or (toss_decision.lower() == 'bowl' and favor == 'bowling'):
                toss1 = 2
        if toss_winner == team2:
            if (toss_decision.lower() == 'bat' and favor == 'batting') or (toss_decision.lower() == 'bowl' and favor == 'bowling'):
                toss2 = 2

    S1 = team1_rating + home1 + toss1
    S2 = team2_rating + home2 + toss2

    tau = 5.0
    p1 = sigmoid((S1 - S2) / tau)
    return S1, S2, p1


if __name__ == '__main__':
    players, matches, pitch_reports = parse_seed_players()

    if not players:
        print('No seed players found at', SEED_PATH)
        raise SystemExit(1)

    # compute aiRatings
    by_team = {}
    for p in players:
        team = p.get('team') or 'Unknown'
        rating = calculate_player_rating(p)
        recent_avg = 0.0
        try:
            recent = p.get('recentForm') or []
            recent_avg = float(sum(recent)/len(recent)) if len(recent) else 0.0
        except Exception:
            recent_avg = 0.0
        by_team.setdefault(team, {'ratings': [], 'recent': []})
        by_team[team]['ratings'].append(rating)
        by_team[team]['recent'].append(recent_avg)

    team_stats = {}
    for t, v in by_team.items():
        team_stats[t] = {
            'avg_rating': sum(v['ratings'])/len(v['ratings']) if v['ratings'] else 0.0,
            'avg_recent_form': sum(v['recent'])/len(v['recent']) if v['recent'] else 0.0,
            'counts': len(v['ratings'])
        }

    print('\nComputed per-player aiRatings (sample):')
    for p in players:
        print('-', p.get('name'), 'team=', p.get('team'), 'rating=', round(calculate_player_rating(p),2))

    # pick the first sample match (India vs Australia at MCG)
    if not matches:
        print('No sample matches found')
        raise SystemExit(1)

    match = matches[0]
    team1 = match.get('team1')
    team2 = match.get('team2')
    venue = match.get('venue')

    print('\nSelected match: {} vs {} at {}'.format(team1, team2, venue))

    t1_rating = team_stats.get(team1, {}).get('avg_rating', 0.0)
    t2_rating = team_stats.get(team2, {}).get('avg_rating', 0.0)
    t1_recent = team_stats.get(team1, {}).get('avg_recent_form', 0.0)
    t2_recent = team_stats.get(team2, {}).get('avg_recent_form', 0.0)

    print('\nTeam numeric summaries:')
    print(team1, 'avg_rating=', round(t1_rating,2), 'avg_recent=', round(t1_recent,2))
    print(team2, 'avg_rating=', round(t2_rating,2), 'avg_recent=', round(t2_recent,2))

    # use example toss values like earlier tests
    toss_winner = 'India'
    toss_decision = 'Bat'

    S1, S2, p1 = heuristic_probability(t1_rating, t2_rating, venue, toss_winner, toss_decision, pitch_reports)
    print('\nHeuristic computation:')
    print('S1 (team1 strength)=', round(S1,3))
    print('S2 (team2 strength)=', round(S2,3))
    print('Heuristic probability Team1 wins p1=', round(p1,4))

    # ML model inference (if pipeline exists)
    if os.path.exists(MODEL_PATH):
        try:
            model = joblib.load(MODEL_PATH)
            # build DataFrame row matching training features
            row = {
                'Team1': team1,
                'Team2': team2,
                'Venue': venue,
                'TossWinner': toss_winner,
                'TossDecision': toss_decision,
                'Team1_avg_rating': t1_rating,
                'Team2_avg_rating': t2_rating,
                'Team1_avg_recent': t1_recent,
                'Team2_avg_recent': t2_recent
            }
            X = pd.DataFrame([row])
            probs = model.predict_proba(X)[0]
            pred = model.predict(X)[0]
            p_ml = float(probs[1]) if len(probs) > 1 else float(probs[0])
            predicted = team1 if pred == 1 else team2
            print('\nML model prediction:')
            print('predictedWinner=', predicted, 'probability=', round(p_ml,4))
        except Exception as e:
            print('Failed to run ML model:', e)
    else:
        print('\nNo ML pipeline found at', MODEL_PATH)
