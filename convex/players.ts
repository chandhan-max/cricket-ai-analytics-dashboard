import { query, mutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";

export const listPlayers = query({
  args: { team: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.team) {
      const team = args.team;
      return await ctx.db
        .query("players")
        .withIndex("by_team", (q) => q.eq("team", team))
        .collect();
    }
    
    return await ctx.db.query("players").collect();
  },
});

export const getPlayer = query({
  args: { playerId: v.id("players") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.playerId);
  },
});

export const addPlayer = mutation({
  args: {
    name: v.string(),
    team: v.string(),
    role: v.string(),
    battingStats: v.object({
      matches: v.number(),
      runs: v.number(),
      average: v.number(),
      strikeRate: v.number(),
      centuries: v.number(),
      fifties: v.number(),
    }),
    bowlingStats: v.optional(v.object({
      matches: v.number(),
      wickets: v.number(),
      average: v.number(),
      economy: v.number(),
      bestFigures: v.string(),
    })),
    fieldingStats: v.object({
      catches: v.number(),
      runOuts: v.number(),
    }),
    recentForm: v.array(v.number()),
  },
  handler: async (ctx, args) => {
    // Calculate AI rating based on stats
    const aiRating = calculatePlayerRating(args);
    
    return await ctx.db.insert("players", {
      ...args,
      aiRating,
    });
  },
});

export const updatePlayerStats = mutation({
  args: {
    playerId: v.id("players"),
    newScore: v.number(),
    wickets: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error("Player not found");

    // Update recent form
    const newRecentForm = [...player.recentForm.slice(-9), args.newScore];
    
    // Update batting stats
    const newRuns = player.battingStats.runs + args.newScore;
    const newMatches = player.battingStats.matches + 1;
    const newAverage = newRuns / newMatches;
    
    const updatedBattingStats = {
      ...player.battingStats,
      matches: newMatches,
      runs: newRuns,
      average: newAverage,
      centuries: player.battingStats.centuries + (args.newScore >= 100 ? 1 : 0),
      fifties: player.battingStats.fifties + (args.newScore >= 50 && args.newScore < 100 ? 1 : 0),
    };

    // Update bowling stats if wickets provided
    let updatedBowlingStats = player.bowlingStats;
    if (args.wickets !== undefined && player.bowlingStats) {
      updatedBowlingStats = {
        ...player.bowlingStats,
        wickets: player.bowlingStats.wickets + args.wickets,
      };
    }

    // Recalculate AI rating
    const aiRating = calculatePlayerRating({
      ...player,
      battingStats: updatedBattingStats,
      bowlingStats: updatedBowlingStats,
      recentForm: newRecentForm,
    });

    await ctx.db.patch(args.playerId, {
      battingStats: updatedBattingStats,
      bowlingStats: updatedBowlingStats,
      recentForm: newRecentForm,
      aiRating,
    });
  },
});

function calculatePlayerRating(player: any): number {
  let rating = 0;
  
  // Batting contribution (40%)
  const battingScore = (player.battingStats.average * 0.4) + 
                      (player.battingStats.strikeRate * 0.3) +
                      (player.battingStats.centuries * 5) +
                      (player.battingStats.fifties * 2);
  rating += battingScore * 0.4;
  
  // Bowling contribution (30% if bowler)
  if (player.bowlingStats && player.role !== "batsman") {
    const bowlingScore = (50 - player.bowlingStats.average) + 
                        (6 - player.bowlingStats.economy) * 5 +
                        (player.bowlingStats.wickets * 0.1);
    rating += Math.max(0, bowlingScore) * 0.3;
  }
  
  // Recent form (20%)
  const recentAvg = player.recentForm.reduce((a: number, b: number) => a + b, 0) / player.recentForm.length;
  rating += recentAvg * 0.2;
  
  // Fielding (10%)
  const fieldingScore = (player.fieldingStats.catches * 2) + (player.fieldingStats.runOuts * 3);
  rating += fieldingScore * 0.1;
  
  return Math.min(100, Math.max(0, rating));
}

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
