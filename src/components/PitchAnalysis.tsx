import { useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function PitchAnalysis() {
  const [showAnalysisForm, setShowAnalysisForm] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState("");
  
  const pitchReports = useQuery(api.pitchAnalysis.getPitchReports, {});
  const venueAnalysis = useQuery(api.pitchAnalysis.getVenueAnalysis, 
    selectedVenue ? { venue: selectedVenue } : "skip"
  );
  const analyzePitch = useAction(api.pitchAnalysis.analyzePitch);

  const venues = ["Lord's", "MCG", "Eden Gardens", "Wankhede", "The Oval", "SCG", "Old Trafford", "Headingley"];

  const handleAnalyzePitch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await analyzePitch({
        venue: formData.get("venue") as string,
        soilType: formData.get("soilType") as string,
        grassCover: parseFloat(formData.get("grassCover") as string),
        moisture: parseFloat(formData.get("moisture") as string),
        hardness: parseFloat(formData.get("hardness") as string),
        cracks: formData.get("cracks") === "true",
        temperature: parseFloat(formData.get("temperature") as string),
        humidity: parseFloat(formData.get("humidity") as string),
        windSpeed: parseFloat(formData.get("windSpeed") as string),
        precipitation: parseFloat(formData.get("precipitation") as string),
      });
      
      toast.success("Pitch analysis completed successfully!");
      setShowAnalysisForm(false);
      e.currentTarget.reset();
    } catch (error) {
      toast.error("Failed to analyze pitch");
    }
  };

  const getFavorabilityColor = (favorability: string) => {
    switch (favorability) {
      case "batting": return "text-green-600 bg-green-100";
      case "bowling": return "text-blue-600 bg-blue-100";
      default: return "text-yellow-600 bg-yellow-100";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Pitch Analysis</h2>
        <button
          onClick={() => setShowAnalysisForm(!showAnalysisForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showAnalysisForm ? "Cancel" : "Analyze Pitch"}
        </button>
      </div>

      {/* Venue Analysis Filter */}
      <div className="flex gap-4 items-center">
        <label className="font-medium">Venue Analysis:</label>
        <select
          value={selectedVenue}
          onChange={(e) => setSelectedVenue(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2"
        >
          <option value="">Select Venue</option>
          {venues.map(venue => (
            <option key={venue} value={venue}>{venue}</option>
          ))}
        </select>
      </div>

      {/* Venue Analysis Summary */}
      {venueAnalysis && (
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h3 className="text-lg font-semibold mb-4">{venueAnalysis.venue} - Historical Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium mb-2">Pitch Favorability Distribution</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Batting Friendly:</span>
                  <span className="font-medium">{venueAnalysis.favorabilityDistribution.batting.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Bowling Friendly:</span>
                  <span className="font-medium">{venueAnalysis.favorabilityDistribution.bowling.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Balanced:</span>
                  <span className="font-medium">{venueAnalysis.favorabilityDistribution.balanced.toFixed(1)}%</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Average Scores</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>First Innings:</span>
                  <span className="font-medium">{venueAnalysis.averageScores.firstInnings}</span>
                </div>
                <div className="flex justify-between">
                  <span>Second Innings:</span>
                  <span className="font-medium">{venueAnalysis.averageScores.secondInnings}</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Statistics</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Analyses:</span>
                  <span className="font-medium">{venueAnalysis.totalAnalyses}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pitch Analysis Form */}
      {showAnalysisForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h3 className="text-lg font-semibold mb-4">New Pitch Analysis</h3>
          <form onSubmit={handleAnalyzePitch} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <label className="block text-sm font-medium mb-1">Soil Type</label>
                <select name="soilType" required className="w-full border border-gray-300 rounded px-3 py-2">
                  <option value="">Select Soil Type</option>
                  <option value="clay">Clay</option>
                  <option value="sandy">Sandy</option>
                  <option value="loamy">Loamy</option>
                  <option value="black-soil">Black Soil</option>
                </select>
              </div>
            </div>

            {/* Pitch Conditions */}
            <div>
              <h4 className="font-medium mb-3">Pitch Conditions</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Grass Cover (%)</label>
                  <input name="grassCover" type="number" min="0" max="100" step="0.1" required 
                         className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Moisture (%)</label>
                  <input name="moisture" type="number" min="0" max="100" step="0.1" required 
                         className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Hardness (1-10)</label>
                  <input name="hardness" type="number" min="1" max="10" step="0.1" required 
                         className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Cracks Present</label>
                  <select name="cracks" required className="w-full border border-gray-300 rounded px-3 py-2">
                    <option value="">Select</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Weather Conditions */}
            <div>
              <h4 className="font-medium mb-3">Weather Conditions</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Temperature (°C)</label>
                  <input name="temperature" type="number" step="0.1" required 
                         className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Humidity (%)</label>
                  <input name="humidity" type="number" min="0" max="100" step="0.1" required 
                         className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Wind Speed (km/h)</label>
                  <input name="windSpeed" type="number" min="0" step="0.1" required 
                         className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Precipitation (mm)</label>
                  <input name="precipitation" type="number" min="0" step="0.1" required 
                         className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
              </div>
            </div>

            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
              Analyze Pitch Conditions
            </button>
          </form>
        </div>
      )}

      {/* Recent Pitch Reports */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="px-6 py-4 border-b bg-gray-50">
          <h3 className="text-lg font-semibold">Recent Pitch Reports</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {pitchReports?.map((report) => (
            <div key={report._id} className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-semibold">{report.venue}</h4>
                  <p className="text-gray-600">{new Date(report.date).toLocaleDateString()}</p>
                </div>
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getFavorabilityColor(report.aiAnalysis.favorability)}`}>
                  {report.aiAnalysis.favorability.charAt(0).toUpperCase() + report.aiAnalysis.favorability.slice(1)} Friendly
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <h5 className="font-medium mb-2">Pitch Conditions</h5>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Soil Type:</span>
                      <span className="capitalize">{report.conditions.soilType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Grass Cover:</span>
                      <span>{report.conditions.grassCover}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Moisture:</span>
                      <span>{report.conditions.moisture}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Hardness:</span>
                      <span>{report.conditions.hardness}/10</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium mb-2">Weather Data</h5>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Temperature:</span>
                      <span>{report.weatherData.temperature}°C</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Humidity:</span>
                      <span>{report.weatherData.humidity}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Wind Speed:</span>
                      <span>{report.weatherData.windSpeed} km/h</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Precipitation:</span>
                      <span>{report.weatherData.precipitation} mm</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium mb-2">Expected Scores</h5>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>1st Innings:</span>
                      <span className="font-medium">{report.aiAnalysis.expectedScore.first_innings}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>2nd Innings:</span>
                      <span className="font-medium">{report.aiAnalysis.expectedScore.second_innings}</span>
                    </div>
                  </div>
                </div>
              </div>

              {report.aiAnalysis.keyInsights.length > 0 && (
                <div className="mt-4">
                  <h5 className="font-medium mb-2">Key Insights</h5>
                  <ul className="text-sm space-y-1">
                    {report.aiAnalysis.keyInsights.map((insight, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
