import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  players: defineTable({
    name: v.string(),
    team: v.string(),
    role: v.string(), // batsman, bowler, all-rounder, wicket-keeper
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
    recentForm: v.array(v.number()), // last 10 match scores
    aiRating: v.number(),
  }).index("by_team", ["team"]).index("by_role", ["role"]),

  matches: defineTable({
    team1: v.string(),
    team2: v.string(),
    venue: v.string(),
    date: v.string(),
    format: v.string(), // T20, ODI, Test
    result: v.optional(v.string()),
    winner: v.optional(v.string()),
    pitchConditions: v.object({
      type: v.string(), // batting, bowling, balanced
      bounce: v.string(), // low, medium, high
      turn: v.string(), // minimal, moderate, significant
      pace: v.string(), // slow, medium, fast
      weatherConditions: v.string(),
    }),
    team1Score: v.optional(v.string()),
    team2Score: v.optional(v.string()),
    aiPrediction: v.optional(v.object({
      predictedWinner: v.string(),
      confidence: v.number(),
      keyFactors: v.array(v.string()),
    })),
  }).index("by_venue", ["venue"]).index("by_date", ["date"]),

  pitchReports: defineTable({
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
      favorability: v.string(), // batting, bowling, balanced
      expectedScore: v.object({
        first_innings: v.number(),
        second_innings: v.number(),
      }),
      keyInsights: v.array(v.string()),
    }),
  }).index("by_venue", ["venue"]),

  playerAnalytics: defineTable({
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
  }).index("by_player", ["playerId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
