import { query, mutation, action, internalQuery, internalMutation, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

export const listMatches = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("matches")
      .order("desc")
      .take(args.limit || 20);
  },
});

export const getMatch = query({
  args: { matchId: v.id("matches") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.matchId);
  },
});

export const addMatch = mutation({
  args: {
    team1: v.string(),
    team2: v.string(),
    venue: v.string(),
    date: v.string(),
    format: v.string(),
    pitchConditions: v.object({
      type: v.string(),
      bounce: v.string(),
      turn: v.string(),
      pace: v.string(),
      weatherConditions: v.string(),
    }),
  },
  handler: async (ctx, args) => {
    const matchId = await ctx.db.insert("matches", args);
    
    // Schedule AI prediction
    await ctx.scheduler.runAfter(0, internal.matches.generateMatchPrediction, {
      matchId,
    });
    
    return matchId;
  },
});

export const updateMatchResult = mutation({
  args: {
    matchId: v.id("matches"),
    result: v.string(),
    winner: v.string(),
    team1Score: v.string(),
    team2Score: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.matchId, {
      result: args.result,
      winner: args.winner,
      team1Score: args.team1Score,
      team2Score: args.team2Score,
    });
  },
});

export const generateMatchPrediction = internalAction({
  args: { matchId: v.id("matches") },
  handler: async (ctx, args) => {
    const match = await ctx.runQuery(internal.matches.getMatchInternal, {
      matchId: args.matchId,
    });
    
    if (!match) return;

    // Try model inference service first (fast HTTP call). If it fails for any reason,
    // fall back to the built-in heuristic below.
    const inferenceUrl = process.env.INFERENCE_URL || 'http://localhost:8000/predict';
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);

      const body = JSON.stringify({
        Team1: match.team1,
        Team2: match.team2,
        Venue: match.venue ?? '',
      });

      const res = await fetch(inferenceUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.ok) {
  const json = await res.json();
  // Expecting { predictedWinner: string, probability: number }
  const predictedWinner = json.predictedWinner as string;
  const probability = Number(json.probability ?? 0);
  const confidence = Math.round(probability * 100);

        await ctx.runMutation(internal.matches.updatePrediction, {
          matchId: args.matchId,
          prediction: {
            predictedWinner,
            confidence,
            keyFactors: ["Model-based prediction"],
          },
        });
        return;
      }
    } catch (e) {
      // ignore and fall back to heuristic
    }

    // Fallback heuristic (existing logic)
    // Get team players
    const team1Players = await ctx.runQuery(internal.players.getPlayersByTeam, {
      team: match.team1,
    });
    const team2Players = await ctx.runQuery(internal.players.getPlayersByTeam, {
      team: match.team2,
    });

    // Calculate team strengths
    const team1Strength = calculateTeamStrength(team1Players, match.pitchConditions);
    const team2Strength = calculateTeamStrength(team2Players, match.pitchConditions);

    // Generate prediction
    const totalStrength = team1Strength + team2Strength;
    const team1Probability = team1Strength / totalStrength;
    
    const predictedWinner = team1Probability > 0.5 ? match.team1 : match.team2;
    const confidence = Math.abs(team1Probability - 0.5) * 200; // Convert to percentage

    const keyFactors = generateKeyFactors(team1Players, team2Players, match.pitchConditions);

    await ctx.runMutation(internal.matches.updatePrediction, {
      matchId: args.matchId,
      prediction: {
        predictedWinner,
        confidence,
        keyFactors,
      },
    });
  },
});

export const getMatchInternal = internalQuery({
  args: { matchId: v.id("matches") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.matchId);
  },
});

export const updatePrediction = internalMutation({
  args: {
    matchId: v.id("matches"),
    prediction: v.object({
      predictedWinner: v.string(),
      confidence: v.number(),
      keyFactors: v.array(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.matchId, {
      aiPrediction: args.prediction,
    });
  },
});

function calculateTeamStrength(players: any[], pitchConditions: any): number {
  let totalStrength = 0;
  
  players.forEach(player => {
    let playerStrength = player.aiRating;
    
    // Adjust based on pitch conditions
    if (pitchConditions.type === "batting" && player.role.includes("batsman")) {
      playerStrength *= 1.2;
    } else if (pitchConditions.type === "bowling" && player.role.includes("bowler")) {
      playerStrength *= 1.2;
    }
    
    // Recent form factor
    const recentAvg = player.recentForm.reduce((a: number, b: number) => a + b, 0) / player.recentForm.length;
    playerStrength *= (1 + (recentAvg - 30) / 100); // Adjust based on recent form
    
    totalStrength += playerStrength;
  });
  
  return totalStrength / players.length;
}

function generateKeyFactors(team1Players: any[], team2Players: any[], pitchConditions: any): string[] {
  const factors = [];
  
  // Pitch condition analysis
  if (pitchConditions.type === "batting") {
    factors.push("Pitch favors batsmen - expect high scores");
  } else if (pitchConditions.type === "bowling") {
    factors.push("Bowling-friendly conditions - low scores expected");
  }
  
  // Team strength comparison
  const team1Avg = team1Players.reduce((sum, p) => sum + p.aiRating, 0) / team1Players.length;
  const team2Avg = team2Players.reduce((sum, p) => sum + p.aiRating, 0) / team2Players.length;
  
  if (Math.abs(team1Avg - team2Avg) > 10) {
    const stronger = team1Avg > team2Avg ? team1Players[0].team : team2Players[0].team;
    factors.push(`${stronger} has significantly stronger squad on paper`);
  }
  
  // Weather impact
  if (pitchConditions.weatherConditions.includes("rain")) {
    factors.push("Weather conditions may affect play");
  }
  
  return factors;
}
