import { useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

export function PlayerAnalytics() {
  const [selectedPlayer, setSelectedPlayer] = useState<Id<"players"> | "">("");
  
  const players = useQuery(api.players.listPlayers, {});
  const playerAnalysis = useQuery(api.playerAnalytics.getPlayerAnalysis, 
    selectedPlayer ? { playerId: selectedPlayer as Id<"players"> } : "skip"
  );
  const generateAnalysis = useAction(api.playerAnalytics.generatePlayerAnalysis);

  const handleGenerateAnalysis = async () => {
    if (!selectedPlayer) {
      toast.error("Please select a player first");
      return;
    }

    try {
      await generateAnalysis({ playerId: selectedPlayer as Id<"players"> });
      toast.success("Player analysis generated successfully!");
    } catch (error) {
      toast.error("Failed to generate analysis");
    }
  };

  const getMetricColor = (value: number) => {
    if (value >= 80) return "text-green-600 bg-green-100";
    if (value >= 60) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const selectedPlayerData = players?.find(p => p._id === selectedPlayer);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Player Analytics</h2>
      </div>

      {/* Player Selection */}
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Select Player for Analysis</label>
            <select
              value={selectedPlayer}
              onChange={(e) => setSelectedPlayer(e.target.value as Id<"players"> | "")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="">Choose a player...</option>
              {players?.map(player => (
                <option key={player._id} value={player._id}>
                  {player.name} ({player.team}) - {player.role}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleGenerateAnalysis}
            disabled={!selectedPlayer}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Generate Analysis
          </button>
        </div>
      </div>

      {/* Player Overview */}
      {selectedPlayerData && (
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Player Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <h4 className="font-medium mb-2">Basic Info</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Name:</span>
                  <span className="font-medium">{selectedPlayerData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Team:</span>
                  <span className="font-medium">{selectedPlayerData.team}</span>
                </div>
                <div className="flex justify-between">
                  <span>Role:</span>
                  <span className="font-medium capitalize">{selectedPlayerData.role}</span>
                </div>
                <div className="flex justify-between">
                  <span>AI Rating:</span>
                  <span className="font-medium">{selectedPlayerData.aiRating.toFixed(1)}/100</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Batting Stats</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Matches:</span>
                  <span className="font-medium">{selectedPlayerData.battingStats.matches}</span>
                </div>
                <div className="flex justify-between">
                  <span>Runs:</span>
                  <span className="font-medium">{selectedPlayerData.battingStats.runs}</span>
                </div>
                <div className="flex justify-between">
                  <span>Average:</span>
                  <span className="font-medium">{selectedPlayerData.battingStats.average.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Strike Rate:</span>
                  <span className="font-medium">{selectedPlayerData.battingStats.strikeRate.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {selectedPlayerData.bowlingStats && (
              <div>
                <h4 className="font-medium mb-2">Bowling Stats</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Wickets:</span>
                    <span className="font-medium">{selectedPlayerData.bowlingStats.wickets}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average:</span>
                    <span className="font-medium">{selectedPlayerData.bowlingStats.average.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Economy:</span>
                    <span className="font-medium">{selectedPlayerData.bowlingStats.economy.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Best:</span>
                    <span className="font-medium">{selectedPlayerData.bowlingStats.bestFigures}</span>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h4 className="font-medium mb-2">Recent Form</h4>
              <div className="flex flex-wrap gap-1">
                {selectedPlayerData.recentForm.map((score, index) => (
                  <span
                    key={index}
                    className={`px-2 py-1 text-xs rounded ${
                      score >= 50 ? "bg-green-100 text-green-800" :
                      score >= 25 ? "bg-yellow-100 text-yellow-800" :
                      "bg-red-100 text-red-800"
                    }`}
                  >
                    {score}
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-600 mt-2">
                Average: {(selectedPlayerData.recentForm.reduce((a, b) => a + b, 0) / selectedPlayerData.recentForm.length).toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* AI Analysis Results */}
      {playerAnalysis && (
        <div className="space-y-6">
          {/* Performance Metrics */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold mb-4">🎯 Performance Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="mb-2">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getMetricColor(playerAnalysis.performanceMetrics.consistency)}`}>
                    {playerAnalysis.performanceMetrics.consistency}%
                  </span>
                </div>
                <p className="text-sm font-medium">Consistency</p>
              </div>
              <div className="text-center">
                <div className="mb-2">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getMetricColor(playerAnalysis.performanceMetrics.pressureHandling)}`}>
                    {playerAnalysis.performanceMetrics.pressureHandling}%
                  </span>
                </div>
                <p className="text-sm font-medium">Pressure Handling</p>
              </div>
              <div className="text-center">
                <div className="mb-2">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getMetricColor(playerAnalysis.performanceMetrics.adaptability)}`}>
                    {playerAnalysis.performanceMetrics.adaptability}%
                  </span>
                </div>
                <p className="text-sm font-medium">Adaptability</p>
              </div>
              <div className="text-center">
                <div className="mb-2">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getMetricColor(playerAnalysis.performanceMetrics.fitnessLevel)}`}>
                    {playerAnalysis.performanceMetrics.fitnessLevel}%
                  </span>
                </div>
                <p className="text-sm font-medium">Fitness Level</p>
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg border shadow-sm">
              <h3 className="text-lg font-semibold mb-4 text-green-600">💪 Strengths</h3>
              <ul className="space-y-2">
                {playerAnalysis.strengthsWeaknesses.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span className="text-sm">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-6 rounded-lg border shadow-sm">
              <h3 className="text-lg font-semibold mb-4 text-red-600">⚠️ Areas for Improvement</h3>
              <ul className="space-y-2">
                {playerAnalysis.strengthsWeaknesses.weaknesses.map((weakness, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-red-500 mr-2">!</span>
                    <span className="text-sm">{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold mb-4 text-blue-600">📋 Recommendations</h3>
            <ul className="space-y-2">
              {playerAnalysis.strengthsWeaknesses.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">→</span>
                  <span className="text-sm">{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Performance Predictions */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold mb-4 text-purple-600">🔮 Performance Predictions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {playerAnalysis.predictedPerformance.nextMatch}
                </div>
                <p className="text-sm text-gray-600">Predicted Next Match Score</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {playerAnalysis.predictedPerformance.nextSeries}
                </div>
                <p className="text-sm text-gray-600">Predicted Series Average</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {playerAnalysis.predictedPerformance.confidence}%
                </div>
                <p className="text-sm text-gray-600">Prediction Confidence</p>
              </div>
            </div>
          </div>

          <div className="text-xs text-gray-500 text-center">
            Analysis generated on {new Date(playerAnalysis.analysisDate).toLocaleDateString()}
          </div>
        </div>
      )}

      {/* No Analysis Message */}
      {selectedPlayer && !playerAnalysis && (
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <div className="text-4xl mb-4">🤖</div>
          <h3 className="text-lg font-semibold mb-2">No Analysis Available</h3>
          <p className="text-gray-600 mb-4">
            Click "Generate Analysis" to create an AI-powered analysis for this player.
          </p>
        </div>
      )}
    </div>
  );
}
