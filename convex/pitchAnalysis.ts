import { query, mutation, action, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

export const analyzePitch = action({
  args: {
    venue: v.string(),
    soilType: v.string(),
    grassCover: v.number(),
    moisture: v.number(),
    hardness: v.number(),
    cracks: v.boolean(),
    temperature: v.number(),
    humidity: v.number(),
    windSpeed: v.number(),
    precipitation: v.number(),
  },
  handler: async (ctx, args) => {
    // AI-based pitch analysis
    const conditions = {
      soilType: args.soilType,
      grassCover: args.grassCover,
      moisture: args.moisture,
      hardness: args.hardness,
      cracks: args.cracks,
    };
    
    const weatherData = {
      temperature: args.temperature,
      humidity: args.humidity,
      windSpeed: args.windSpeed,
      precipitation: args.precipitation,
    };

    // Determine pitch favorability
    let favorability = "balanced";
    let expectedFirstInnings = 250;
    let expectedSecondInnings = 230;
    const insights = [];

    // Batting-friendly conditions
    if (args.hardness > 7 && args.grassCover < 30 && !args.cracks) {
      favorability = "batting";
      expectedFirstInnings = 320;
      expectedSecondInnings = 280;
      insights.push("Hard pitch with minimal grass - ideal for batting");
    }
    
    // Bowling-friendly conditions
    if (args.moisture > 60 || args.grassCover > 70 || args.cracks) {
      favorability = "bowling";
      expectedFirstInnings = 180;
      expectedSecondInnings = 160;
      insights.push("High moisture/grass coverage favors bowlers");
    }

    // Weather impact
    if (args.humidity > 70) {
      insights.push("High humidity will assist swing bowling");
      expectedFirstInnings -= 20;
      expectedSecondInnings -= 20;
    }

    if (args.windSpeed > 15) {
      insights.push("Strong winds may affect batting and bowling");
    }

    if (args.precipitation > 0) {
      insights.push("Rain expected - may interrupt play");
      favorability = "bowling";
    }

    const aiAnalysis = {
      favorability,
      expectedScore: {
        first_innings: expectedFirstInnings,
        second_innings: expectedSecondInnings,
      },
      keyInsights: insights,
    };

    // Store the analysis
    await ctx.runMutation(internal.pitchAnalysis.storePitchReport, {
      venue: args.venue,
      date: new Date().toISOString().split('T')[0],
      conditions,
      weatherData,
      aiAnalysis,
    });

    return aiAnalysis;
  },
});

export const storePitchReport = internalMutation({
  args: {
    venue: v.string(),
    date: v.string(),
    conditions: v.object({
      soilType: v.string(),
      grassCover: v.number(),
      moisture: v.number(),
      hardness: v.number(),
      cracks: v.boolean(),
    }),
    weatherData: v.object({
      temperature: v.number(),
      humidity: v.number(),
      windSpeed: v.number(),
      precipitation: v.number(),
    }),
    aiAnalysis: v.object({
      favorability: v.string(),
      expectedScore: v.object({
        first_innings: v.number(),
        second_innings: v.number(),
      }),
      keyInsights: v.array(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("pitchReports", args);
  },
});

export const getPitchReports = query({
  args: { venue: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.venue) {
      const venue = args.venue;
      return await ctx.db
        .query("pitchReports")
        .withIndex("by_venue", (q) => q.eq("venue", venue))
        .order("desc")
        .take(10);
    }
    return await ctx.db.query("pitchReports").order("desc").take(20);
  },
});

export const getVenueAnalysis = query({
  args: { venue: v.string() },
  handler: async (ctx, args) => {
    const reports = await ctx.db
      .query("pitchReports")
      .withIndex("by_venue", (q) => q.eq("venue", args.venue))
      .collect();

    if (reports.length === 0) return null;

    // Calculate venue statistics
    const totalReports = reports.length;
    const battingFriendly = reports.filter(r => r.aiAnalysis.favorability === "batting").length;
    const bowlingFriendly = reports.filter(r => r.aiAnalysis.favorability === "bowling").length;
    const balanced = reports.filter(r => r.aiAnalysis.favorability === "balanced").length;

    const avgFirstInnings = reports.reduce((sum, r) => sum + r.aiAnalysis.expectedScore.first_innings, 0) / totalReports;
    const avgSecondInnings = reports.reduce((sum, r) => sum + r.aiAnalysis.expectedScore.second_innings, 0) / totalReports;

    return {
      venue: args.venue,
      totalAnalyses: totalReports,
      favorabilityDistribution: {
        batting: (battingFriendly / totalReports) * 100,
        bowling: (bowlingFriendly / totalReports) * 100,
        balanced: (balanced / totalReports) * 100,
      },
      averageScores: {
        firstInnings: Math.round(avgFirstInnings),
        secondInnings: Math.round(avgSecondInnings),
      },
      recentReports: reports.slice(0, 5),
    };
  },
});
