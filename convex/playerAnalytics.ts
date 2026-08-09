import { query, mutation, action, internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

export const generatePlayerAnalysis = action({
  args: { playerId: v.id("players") },
  handler: async (ctx, args) => {
    const player = await ctx.runQuery(internal.players.getPlayerInternal, {
      playerId: args.playerId,
    });
    
    if (!player) throw new Error("Player not found");

    // Calculate performance metrics
    const performanceMetrics = calculatePerformanceMetrics(player);
    
    // Analyze strengths and weaknesses
    const strengthsWeaknesses = analyzeStrengthsWeaknesses(player);
    
    // Predict future performance
    const predictedPerformance = predictFuturePerformance(player);

    const analysis = {
      playerId: args.playerId,
      analysisDate: new Date().toISOString().split('T')[0],
      performanceMetrics,
      strengthsWeaknesses,
      predictedPerformance,
    };

    await ctx.runMutation(internal.playerAnalytics.storeAnalysis, analysis);
    
    return analysis;
  },
});

export const storeAnalysis = internalMutation({
  args: {
    playerId: v.id("players"),
    analysisDate: v.string(),
    performanceMetrics: v.object({
      consistency: v.number(),
      pressureHandling: v.number(),
      adaptability: v.number(),
      fitnessLevel: v.number(),
    }),
    strengthsWeaknesses: v.object({
      strengths: v.array(v.string()),
      weaknesses: v.array(v.string()),
      recommendations: v.array(v.string()),
    }),
    predictedPerformance: v.object({
      nextMatch: v.number(),
      nextSeries: v.number(),
      confidence: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("playerAnalytics", args);
  },
});

export const getPlayerAnalysis = query({
  args: { playerId: v.id("players") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("playerAnalytics")
      .withIndex("by_player", (q) => q.eq("playerId", args.playerId))
      .order("desc")
      .first();
  },
});

export const getPlayersByTeam = internalQuery({
  args: { team: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("players")
      .withIndex("by_team", (q) => q.eq("team", args.team))
      .collect();
  },
});

export const getPlayerInternal = internalQuery({
  args: { playerId: v.id("players") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.playerId);
  },
});

function calculatePerformanceMetrics(player: any) {
  // Consistency: Based on standard deviation of recent scores
  const recentScores = player.recentForm;
  const mean = recentScores.reduce((a: number, b: number) => a + b, 0) / recentScores.length;
  const variance = recentScores.reduce((sum: number, score: number) => sum + Math.pow(score - mean, 2), 0) / recentScores.length;
  const stdDev = Math.sqrt(variance);
  const consistency = Math.max(0, 100 - (stdDev * 2)); // Lower std dev = higher consistency

  // Pressure handling: Based on performance in high-stakes matches (simulated)
  const pressureHandling = Math.min(100, player.aiRating + (player.battingStats.centuries * 5));

  // Adaptability: Based on performance across different conditions (simulated)
  const adaptability = Math.min(100, 50 + (player.battingStats.average > 40 ? 30 : 0) + (player.recentForm.filter((s: number) => s > 50).length * 5));

  // Fitness level: Based on recent form trend
  const recentTrend = recentScores.slice(-5).reduce((a: number, b: number) => a + b, 0) / 5 - recentScores.slice(-10, -5).reduce((a: number, b: number) => a + b, 0) / 5;
  const fitnessLevel = Math.min(100, Math.max(0, 70 + recentTrend));

  return {
    consistency: Math.round(consistency),
    pressureHandling: Math.round(pressureHandling),
    adaptability: Math.round(adaptability),
    fitnessLevel: Math.round(fitnessLevel),
  };
}

function analyzeStrengthsWeaknesses(player: any) {
  const strengths = [];
  const weaknesses = [];
  const recommendations = [];

  // Batting analysis
  if (player.battingStats.average > 45) {
    strengths.push("Excellent batting average");
  } else if (player.battingStats.average < 25) {
    weaknesses.push("Low batting average needs improvement");
    recommendations.push("Focus on technique and shot selection");
  }

  if (player.battingStats.strikeRate > 130) {
    strengths.push("Aggressive batting style");
  } else if (player.battingStats.strikeRate < 100) {
    weaknesses.push("Slow scoring rate");
    recommendations.push("Work on power hitting and rotation of strike");
  }

  // Bowling analysis
  if (player.bowlingStats) {
    if (player.bowlingStats.average < 25) {
      strengths.push("Excellent bowling average");
    } else if (player.bowlingStats.average > 35) {
      weaknesses.push("High bowling average");
      recommendations.push("Focus on line, length, and variations");
    }

    if (player.bowlingStats.economy < 6) {
      strengths.push("Economical bowling");
    } else if (player.bowlingStats.economy > 8) {
      weaknesses.push("Expensive bowling");
      recommendations.push("Work on controlling run flow");
    }
  }

  // Recent form analysis
  const recentAvg = player.recentForm.reduce((a: number, b: number) => a + b, 0) / player.recentForm.length;
  if (recentAvg > 40) {
    strengths.push("Excellent recent form");
  } else if (recentAvg < 20) {
    weaknesses.push("Poor recent form");
    recommendations.push("Mental conditioning and practice sessions needed");
  }

  // Fielding analysis
  if (player.fieldingStats.catches > 20) {
    strengths.push("Reliable fielder");
  }

  return { strengths, weaknesses, recommendations };
}

function predictFuturePerformance(player: any) {
  const recentForm = player.recentForm;
  const trend = calculateTrend(recentForm);
  
  // Base prediction on current average and recent trend
  const basePerformance = player.battingStats.average;
  const nextMatch = Math.max(0, basePerformance + trend * 10);
  const nextSeries = Math.max(0, basePerformance + trend * 5);
  
  // Calculate confidence based on consistency
  const consistency = calculateConsistency(recentForm);
  const confidence = Math.min(100, consistency * 100);

  return {
    nextMatch: Math.round(nextMatch),
    nextSeries: Math.round(nextSeries),
    confidence: Math.round(confidence),
  };
}

function calculateTrend(scores: number[]): number {
  if (scores.length < 2) return 0;
  
  const n = scores.length;
  const sumX = (n * (n + 1)) / 2;
  const sumY = scores.reduce((a, b) => a + b, 0);
  const sumXY = scores.reduce((sum, score, index) => sum + score * (index + 1), 0);
  const sumX2 = (n * (n + 1) * (2 * n + 1)) / 6;
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  return slope;
}

function calculateConsistency(scores: number[]): number {
  if (scores.length === 0) return 0;
  
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
  const stdDev = Math.sqrt(variance);
  
  return Math.max(0, 1 - (stdDev / mean));
}
