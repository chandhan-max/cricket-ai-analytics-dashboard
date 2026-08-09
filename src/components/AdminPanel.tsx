import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function AdminPanel() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  
  const seedDatabase = useMutation(api.seedData.seedDatabase);
  const clearDatabase = useMutation(api.seedData.clearDatabase);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      const result = await seedDatabase({});
      toast.success(`Database seeded successfully! Added ${result.playersAdded} players, ${result.matchesAdded} matches, and ${result.pitchReportsAdded} pitch reports.`);
    } catch (error) {
      toast.error("Failed to seed database");
      console.error(error);
    } finally {
      setIsSeeding(false);
    }
  };

  const handleClearDatabase = async () => {
    if (!confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      return;
    }
    
    setIsClearing(true);
    try {
      await clearDatabase({});
      toast.success("Database cleared successfully!");
    } catch (error) {
      toast.error("Failed to clear database");
      console.error(error);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-orange-600">🔧 Admin Panel</h3>
      <p className="text-gray-600 mb-6">
        Manage your cricket database with sample data. Use these tools to quickly populate or reset your database.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-lg p-4">
          <h4 className="font-medium mb-2">Seed Sample Data</h4>
          <p className="text-sm text-gray-600 mb-4">
            Add realistic cricket data including players from India, Australia, England, matches, and pitch reports.
          </p>
          <button
            onClick={handleSeedDatabase}
            disabled={isSeeding}
            className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSeeding ? "Seeding..." : "Seed Database"}
          </button>
        </div>

        <div className="border rounded-lg p-4">
          <h4 className="font-medium mb-2">Clear All Data</h4>
          <p className="text-sm text-gray-600 mb-4">
            Remove all players, matches, pitch reports, and analytics data from the database.
          </p>
          <button
            onClick={handleClearDatabase}
            disabled={isClearing}
            className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isClearing ? "Clearing..." : "Clear Database"}
          </button>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">Sample Data Includes:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 10+ Professional cricket players with realistic stats</li>
          <li>• Players from India, Australia, and England teams</li>
          <li>• 4 Sample matches with different formats (T20, ODI, Test)</li>
          <li>• 3 Detailed pitch analysis reports</li>
          <li>• AI-calculated player ratings and performance metrics</li>
        </ul>
      </div>
    </div>
  );
}
