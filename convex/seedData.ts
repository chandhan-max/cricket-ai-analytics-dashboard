import { mutation } from "./_generated/server";
import { v } from "convex/values";

// Sample cricket data
const samplePlayers = [
  // India
  {
    name: "Virat Kohli",
    team: "India",
    role: "batsman",
    battingStats: {
      matches: 254,
      runs: 12344,
      average: 57.32,
      strikeRate: 93.17,
      centuries: 43,
      fifties: 64
    },
    bowlingStats: undefined,
    fieldingStats: { catches: 132, runOuts: 15 },
    recentForm: [45, 67, 23, 89, 34, 56, 78, 12, 45, 67]
  },
  {
    name: "Rohit Sharma",
    team: "India",
    role: "batsman",
    battingStats: {
      matches: 243,
      runs: 9205,
      average: 48.96,
      strikeRate: 88.90,
      centuries: 29,
      fifties: 43
    },
    fieldingStats: { catches: 67, runOuts: 8 },
    recentForm: [78, 34, 56, 89, 23, 45, 67, 12, 78, 34]
  },
  {
    name: "Jasprit Bumrah",
    team: "India",
    role: "bowler",
    battingStats: {
      matches: 72,
      runs: 89,
      average: 8.90,
      strikeRate: 67.42,
      centuries: 0,
      fifties: 0
    },
    bowlingStats: {
      matches: 72,
      wickets: 121,
      average: 24.43,
      economy: 4.63,
      bestFigures: "6/19"
    },
    fieldingStats: { catches: 12, runOuts: 2 },
    recentForm: [12, 8, 23, 5, 34, 15, 7, 19, 11, 6]
  },
  {
    name: "Ravindra Jadeja",
    team: "India",
    role: "all-rounder",
    battingStats: {
      matches: 168,
      runs: 2756,
      average: 32.24,
      strikeRate: 86.23,
      centuries: 0,
      fifties: 13
    },
    bowlingStats: {
      matches: 168,
      wickets: 220,
      average: 34.73,
      economy: 4.91,
      bestFigures: "5/33"
    },
    fieldingStats: { catches: 89, runOuts: 23 },
    recentForm: [34, 56, 12, 45, 67, 23, 78, 34, 12, 56]
  },
  {
    name: "MS Dhoni",
    team: "India",
    role: "wicket-keeper",
    battingStats: {
      matches: 350,
      runs: 10773,
      average: 50.57,
      strikeRate: 87.56,
      centuries: 10,
      fifties: 73
    },
    fieldingStats: { catches: 256, runOuts: 38 },
    recentForm: [45, 23, 67, 34, 78, 12, 56, 89, 23, 45]
  },

  // Australia
  {
    name: "Steve Smith",
    team: "Australia",
    role: "batsman",
    battingStats: {
      matches: 128,
      runs: 7540,
      average: 61.80,
      strikeRate: 88.69,
      centuries: 27,
      fifties: 31
    },
    fieldingStats: { catches: 112, runOuts: 7 },
    recentForm: [89, 45, 67, 23, 78, 34, 56, 12, 89, 45]
  },
  {
    name: "David Warner",
    team: "Australia",
    role: "batsman",
    battingStats: {
      matches: 112,
      runs: 5455,
      average: 44.59,
      strikeRate: 95.43,
      centuries: 18,
      fifties: 23
    },
    fieldingStats: { catches: 45, runOuts: 12 },
    recentForm: [67, 78, 34, 56, 23, 89, 45, 67, 12, 78]
  },
  {
    name: "Pat Cummins",
    team: "Australia",
    role: "bowler",
    battingStats: {
      matches: 34,
      runs: 567,
      average: 19.55,
      strikeRate: 78.23,
      centuries: 0,
      fifties: 1
    },
    bowlingStats: {
      matches: 34,
      wickets: 164,
      average: 21.59,
      economy: 2.69,
      bestFigures: "6/23"
    },
    fieldingStats: { catches: 23, runOuts: 1 },
    recentForm: [23, 12, 34, 8, 45, 15, 67, 9, 23, 11]
  },

  // England
  {
    name: "Joe Root",
    team: "England",
    role: "batsman",
    battingStats: {
      matches: 124,
      runs: 9460,
      average: 49.53,
      strikeRate: 86.37,
      centuries: 24,
      fifties: 50
    },
    fieldingStats: { catches: 134, runOuts: 9 },
    recentForm: [78, 56, 89, 34, 67, 23, 45, 78, 56, 34]
  },
  {
    name: "Ben Stokes",
    team: "England",
    role: "all-rounder",
    battingStats: {
      matches: 95,
      runs: 4939,
      average: 35.89,
      strikeRate: 93.23,
      centuries: 11,
      fifties: 26
    },
    bowlingStats: {
      matches: 95,
      wickets: 174,
      average: 32.26,
      economy: 3.17,
      bestFigures: "6/22"
    },
    fieldingStats: { catches: 119, runOuts: 15 },
    recentForm: [56, 34, 78, 45, 23, 67, 89, 12, 56, 78]
  }
];

const sampleMatches = [
  {
    team1: "India",
    team2: "Australia",
    venue: "MCG",
    date: "2024-01-15",
    format: "ODI",
    pitchConditions: {
      type: "batting",
      bounce: "medium",
      turn: "minimal",
      pace: "medium",
      weatherConditions: "sunny"
    }
  },
  {
    team1: "England",
    team2: "Pakistan",
    venue: "Lord's",
    date: "2024-01-20",
    format: "Test",
    pitchConditions: {
      type: "balanced",
      bounce: "medium",
      turn: "moderate",
      pace: "medium",
      weatherConditions: "cloudy"
    }
  },
  {
    team1: "India",
    team2: "England",
    venue: "Eden Gardens",
    date: "2024-01-25",
    format: "T20",
    pitchConditions: {
      type: "batting",
      bounce: "high",
      turn: "minimal",
      pace: "fast",
      weatherConditions: "sunny"
    }
  },
  {
    team1: "Australia",
    team2: "South Africa",
    venue: "SCG",
    date: "2024-02-01",
    format: "ODI",
    pitchConditions: {
      type: "bowling",
      bounce: "low",
      turn: "significant",
      pace: "slow",
      weatherConditions: "overcast"
    }
  }
];

const samplePitchReports = [
  {
    venue: "MCG",
    date: "2024-01-10",
    conditions: {
      soilType: "clay",
      grassCover: 25.5,
      moisture: 35.2,
      hardness: 8.2,
      cracks: false
    },
    weatherData: {
      temperature: 28.5,
      humidity: 45.3,
      windSpeed: 12.7,
      precipitation: 0.0
    },
    aiAnalysis: {
      favorability: "batting",
      expectedScore: {
        first_innings: 320,
        second_innings: 285
      },
      keyInsights: [
        "Hard pitch with minimal grass - ideal for batting",
        "Low moisture content favors batsmen",
        "Excellent weather conditions for cricket"
      ]
    }
  },
  {
    venue: "Lord's",
    date: "2024-01-12",
    conditions: {
      soilType: "loamy",
      grassCover: 65.8,
      moisture: 72.1,
      hardness: 6.5,
      cracks: true
    },
    weatherData: {
      temperature: 18.2,
      humidity: 78.5,
      windSpeed: 15.3,
      precipitation: 2.1
    },
    aiAnalysis: {
      favorability: "bowling",
      expectedScore: {
        first_innings: 180,
        second_innings: 160
      },
      keyInsights: [
        "High moisture/grass coverage favors bowlers",
        "High humidity will assist swing bowling",
        "Strong winds may affect batting and bowling",
        "Rain expected - may interrupt play"
      ]
    }
  },
  {
    venue: "Eden Gardens",
    date: "2024-01-14",
    conditions: {
      soilType: "black-soil",
      grassCover: 15.2,
      moisture: 28.7,
      hardness: 9.1,
      cracks: false
    },
    weatherData: {
      temperature: 32.8,
      humidity: 55.2,
      windSpeed: 8.4,
      precipitation: 0.0
    },
    aiAnalysis: {
      favorability: "batting",
      expectedScore: {
        first_innings: 340,
        second_innings: 310
      },
      keyInsights: [
        "Hard pitch with minimal grass - ideal for batting",
        "Black soil provides excellent batting surface",
        "Perfect weather conditions for high scoring"
      ]
    }
  }
];

export const seedDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    console.log("Starting database seeding...");
    
    // Helper function to calculate AI rating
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

    try {
      // Seed Players
      console.log("Seeding players...");
      const playerIds = [];
      for (const playerData of samplePlayers) {
        const aiRating = calculatePlayerRating(playerData);
        const playerId = await ctx.db.insert("players", {
          ...playerData,
          aiRating
        });
        playerIds.push(playerId);
        console.log(`Added player: ${playerData.name}`);
      }

      // Seed Matches
      console.log("Seeding matches...");
      const matchIds = [];
      for (const matchData of sampleMatches) {
        const matchId = await ctx.db.insert("matches", matchData);
        matchIds.push(matchId);
        console.log(`Added match: ${matchData.team1} vs ${matchData.team2}`);
      }

      // Seed Pitch Reports
      console.log("Seeding pitch reports...");
      for (const pitchData of samplePitchReports) {
        await ctx.db.insert("pitchReports", pitchData);
        console.log(`Added pitch report for: ${pitchData.venue}`);
      }

      console.log("Database seeding completed successfully!");
      return {
        success: true,
        playersAdded: playerIds.length,
        matchesAdded: matchIds.length,
        pitchReportsAdded: samplePitchReports.length
      };

    } catch (error) {
      console.error("Error seeding database:", error);
      throw new Error(`Failed to seed database: ${error}`);
    }
  },
});

export const clearDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    console.log("Clearing database...");
    
    try {
      // Clear all tables
      const players = await ctx.db.query("players").collect();
      for (const player of players) {
        await ctx.db.delete(player._id);
      }

      const matches = await ctx.db.query("matches").collect();
      for (const match of matches) {
        await ctx.db.delete(match._id);
      }

      const pitchReports = await ctx.db.query("pitchReports").collect();
      for (const report of pitchReports) {
        await ctx.db.delete(report._id);
      }

      const analytics = await ctx.db.query("playerAnalytics").collect();
      for (const analytic of analytics) {
        await ctx.db.delete(analytic._id);
      }

      console.log("Database cleared successfully!");
      return { success: true, message: "Database cleared successfully" };

    } catch (error) {
      console.error("Error clearing database:", error);
      throw new Error(`Failed to clear database: ${error}`);
    }
  },
});
