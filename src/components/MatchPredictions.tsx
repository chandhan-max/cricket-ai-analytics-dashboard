import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function MatchPredictions() {
  const [showAddForm, setShowAddForm] = useState(false);
  
  const matches = useQuery(api.matches.listMatches, { limit: 10 });
  const addMatch = useMutation(api.matches.addMatch);
  const updateMatchResult = useMutation(api.matches.updateMatchResult);

  const teams = ["India", "Australia", "England", "Pakistan", "South Africa", "New Zealand", "West Indies", "Sri Lanka"];
  const venues = ["Lord's", "MCG", "Eden Gardens", "Wankhede", "The Oval", "SCG", "Old Trafford", "Headingley"];

  const handleAddMatch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await addMatch({
        team1: formData.get("team1") as string,
        team2: formData.get("team2") as string,
        venue: formData.get("venue") as string,
        date: formData.get("date") as string,
        format: formData.get("format") as string,
        pitchConditions: {
          type: formData.get("pitchType") as string,
          bounce: formData.get("bounce") as string,
          turn: formData.get("turn") as string,
          pace: formData.get("pace") as string,
          weatherConditions: formData.get("weather") as string,
        },
      });
      
      toast.success("Match added successfully! AI prediction will be generated.");
      setShowAddForm(false);
      e.currentTarget.reset();
    } catch (error) {
      toast.error("Failed to add match");
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 70) return "text-green-600 bg-green-100";
    if (confidence >= 50) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Match Predictions</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showAddForm ? "Cancel" : "Add Match"}
        </button>
      </div>

      {/* Add Match Form */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Add New Match</h3>
          <form onSubmit={handleAddMatch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Team 1</label>
              <select name="team1" required className="w-full border border-gray-300 rounded px-3 py-2">
                <option value="">Select Team 1</option>
                {teams.map(team => (
                  <option key={team} value={team}>{team}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Team 2</label>
              <select name="team2" required className="w-full border border-gray-300 rounded px-3 py-2">
                <option value="">Select Team 2</option>
                {teams.map(team => (
                  <option key={team} value={team}>{team}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Venue</label>
              <select name="venue" required className="w-full border border-gray-300 rounded px-3 py-2">
                <option value="">Select Venue</option>
                {venues.map(venue => (
                  <option key={venue} value={venue}>{venue}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input name="date" type="date" required className="w-full border border-gray-300 rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Format</label>
              <select name="format" required className="w-full border border-gray-300 rounded px-3 py-2">
                <option value="">Select Format</option>
                <option value="T20">T20</option>
                <option value="ODI">ODI</option>
                <option value="Test">Test</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Weather</label>
              <select name="weather" required className="w-full border border-gray-300 rounded px-3 py-2">
                <option value="">Select Weather</option>
                <option value="sunny">Sunny</option>
                <option value="cloudy">Cloudy</option>
                <option value="overcast">Overcast</option>
                <option value="rain">Rain Expected</option>
              </select>
            </div>
            
            {/* Pitch Conditions */}
            <div className="col-span-full">
              <h4 className="font-medium mb-2">Pitch Conditions</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm mb-1">Pitch Type</label>
                  <select name="pitchType" required className="w-full border border-gray-300 rounded px-3 py-2">
                    <option value="">Select Type</option>
                    <option value="batting">Batting Friendly</option>
                    <option value="bowling">Bowling Friendly</option>
                    <option value="balanced">Balanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Bounce</label>
                  <select name="bounce" required className="w-full border border-gray-300 rounded px-3 py-2">
                    <option value="">Select Bounce</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Turn</label>
                  <select name="turn" required className="w-full border border-gray-300 rounded px-3 py-2">
                    <option value="">Select Turn</option>
                    <option value="minimal">Minimal</option>
                    <option value="moderate">Moderate</option>
                    <option value="significant">Significant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Pace</label>
                  <select name="pace" required className="w-full border border-gray-300 rounded px-3 py-2">
                    <option value="">Select Pace</option>
                    <option value="slow">Slow</option>
                    <option value="medium">Medium</option>
                    <option value="fast">Fast</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="col-span-full">
              <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
                Add Match & Generate Prediction
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Matches List */}
      <div className="space-y-4">
        {matches?.map((match) => (
          <div key={match._id} className="bg-white rounded-lg border shadow-sm p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold">
                  {match.team1} vs {match.team2}
                </h3>
                <p className="text-gray-600">
                  {match.venue} • {new Date(match.date).toLocaleDateString()} • {match.format}
                </p>
              </div>
              <div className="text-right">
                {match.result ? (
                  <div>
                    <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
                      Completed
                    </span>
                    <p className="text-sm text-gray-600 mt-1">Winner: {match.winner}</p>
                  </div>
                ) : (
                  <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
                    Upcoming
                  </span>
                )}
              </div>
            </div>

            {/* Pitch Conditions */}
            <div className="mb-4">
              <h4 className="font-medium mb-2">Pitch Conditions</h4>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Type:</span>
                  <p className="font-medium capitalize">{match.pitchConditions.type}</p>
                </div>
                <div>
                  <span className="text-gray-600">Bounce:</span>
                  <p className="font-medium capitalize">{match.pitchConditions.bounce}</p>
                </div>
                <div>
                  <span className="text-gray-600">Turn:</span>
                  <p className="font-medium capitalize">{match.pitchConditions.turn}</p>
                </div>
                <div>
                  <span className="text-gray-600">Pace:</span>
                  <p className="font-medium capitalize">{match.pitchConditions.pace}</p>
                </div>
                <div>
                  <span className="text-gray-600">Weather:</span>
                  <p className="font-medium capitalize">{match.pitchConditions.weatherConditions}</p>
                </div>
              </div>
            </div>

            {/* AI Prediction */}
            {match.aiPrediction && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium mb-3">🤖 AI Prediction</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Predicted Winner</p>
                    <p className="font-semibold text-lg">{match.aiPrediction.predictedWinner}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Confidence</p>
                    <span className={`inline-flex px-2 py-1 text-sm font-semibold rounded-full ${getConfidenceColor(match.aiPrediction.confidence)}`}>
                      {match.aiPrediction.confidence.toFixed(1)}%
                    </span>
                  </div>
                </div>
                {match.aiPrediction.keyFactors.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 mb-2">Key Factors</p>
                    <ul className="text-sm space-y-1">
                      {match.aiPrediction.keyFactors.map((factor, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-blue-500 mr-2">•</span>
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Scores */}
            {match.team1Score && match.team2Score && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-medium mb-2">Match Result</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">{match.team1}:</span>
                    <p className="font-medium">{match.team1Score}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">{match.team2}:</span>
                    <p className="font-medium">{match.team2Score}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
