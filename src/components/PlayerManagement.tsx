import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function PlayerManagement() {
  const [selectedTeam, setSelectedTeam] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  
  const players = useQuery(api.players.listPlayers, selectedTeam ? { team: selectedTeam } : {});
  const addPlayer = useMutation(api.players.addPlayer);
  const updatePlayerStats = useMutation(api.players.updatePlayerStats);

  const teams = ["India", "Australia", "England", "Pakistan", "South Africa", "New Zealand", "West Indies", "Sri Lanka"];

  const handleAddPlayer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await addPlayer({
        name: formData.get("name") as string,
        team: formData.get("team") as string,
        role: formData.get("role") as string,
        battingStats: {
          matches: parseInt(formData.get("matches") as string) || 0,
          runs: parseInt(formData.get("runs") as string) || 0,
          average: parseFloat(formData.get("average") as string) || 0,
          strikeRate: parseFloat(formData.get("strikeRate") as string) || 0,
          centuries: parseInt(formData.get("centuries") as string) || 0,
          fifties: parseInt(formData.get("fifties") as string) || 0,
        },
        bowlingStats: formData.get("role") !== "batsman" ? {
          matches: parseInt(formData.get("bowlingMatches") as string) || 0,
          wickets: parseInt(formData.get("wickets") as string) || 0,
          average: parseFloat(formData.get("bowlingAverage") as string) || 0,
          economy: parseFloat(formData.get("economy") as string) || 0,
          bestFigures: formData.get("bestFigures") as string || "0/0",
        } : undefined,
        fieldingStats: {
          catches: parseInt(formData.get("catches") as string) || 0,
          runOuts: parseInt(formData.get("runOuts") as string) || 0,
        },
        recentForm: [30, 25, 45, 20, 35, 50, 15, 40, 30, 25], // Default recent form
      });
      
      toast.success("Player added successfully!");
      setShowAddForm(false);
      e.currentTarget.reset();
    } catch (error) {
      toast.error("Failed to add player");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Player Management</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showAddForm ? "Cancel" : "Add Player"}
        </button>
      </div>

      {/* Team Filter */}
      <div className="flex gap-4 items-center">
        <label className="font-medium">Filter by Team:</label>
        <select
          value={selectedTeam}
          onChange={(e) => setSelectedTeam(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2"
        >
          <option value="">All Teams</option>
          {teams.map(team => (
            <option key={team} value={team}>{team}</option>
          ))}
        </select>
      </div>

      {/* Add Player Form */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Add New Player</h3>
          <form onSubmit={handleAddPlayer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input name="name" type="text" required className="w-full border border-gray-300 rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Team</label>
              <select name="team" required className="w-full border border-gray-300 rounded px-3 py-2">
                <option value="">Select Team</option>
                {teams.map(team => (
                  <option key={team} value={team}>{team}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <select name="role" required className="w-full border border-gray-300 rounded px-3 py-2">
                <option value="">Select Role</option>
                <option value="batsman">Batsman</option>
                <option value="bowler">Bowler</option>
                <option value="all-rounder">All-rounder</option>
                <option value="wicket-keeper">Wicket-keeper</option>
              </select>
            </div>
            
            {/* Batting Stats */}
            <div className="col-span-full">
              <h4 className="font-medium mb-2">Batting Statistics</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div>
                  <label className="block text-sm mb-1">Matches</label>
                  <input name="matches" type="number" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Runs</label>
                  <input name="runs" type="number" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Average</label>
                  <input name="average" type="number" step="0.01" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Strike Rate</label>
                  <input name="strikeRate" type="number" step="0.01" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Centuries</label>
                  <input name="centuries" type="number" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Fifties</label>
                  <input name="fifties" type="number" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
              </div>
            </div>

            {/* Fielding Stats */}
            <div className="col-span-full">
              <h4 className="font-medium mb-2">Fielding Statistics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Catches</label>
                  <input name="catches" type="number" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Run Outs</label>
                  <input name="runOuts" type="number" className="w-full border border-gray-300 rounded px-3 py-2" />
                </div>
              </div>
            </div>

            <div className="col-span-full">
              <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
                Add Player
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Players List */}
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50">
          <h3 className="text-lg font-semibold">Players ({players?.length || 0})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Average</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Strike Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">AI Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {players?.map((player) => (
                <tr key={player._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{player.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{player.team}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {player.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{player.battingStats.average.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{player.battingStats.strikeRate.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${player.aiRating}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{player.aiRating.toFixed(1)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
