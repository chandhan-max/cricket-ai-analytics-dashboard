import React, { useState } from "react";
import { PlayerManagement } from "./PlayerManagement";
import { MatchPredictions } from "./MatchPredictions";
import { PitchAnalysis } from "./PitchAnalysis";
import { PlayerAnalytics } from "./PlayerAnalytics";
import { AdminPanel } from "./AdminPanel";

export function CricketDashboard() {
  const [activeTab, setActiveTab] = useState("players");

  const tabs = [
    { id: "players", label: "Player Management", icon: "👤" },
    { id: "analytics", label: "Player Analytics", icon: "📈" },
    { id: "matches", label: "Match Predictions", icon: "🏆" },
    { id: "pitch", label: "Pitch Analysis", icon: "🏟️" },
    { id: "data", label: "Dataset", icon: "📁" },
    { id: "admin", label: "Admin Panel", icon: "🔧" },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "players" && <PlayerManagement />}
        {activeTab === "analytics" && <PlayerAnalytics />}
        {activeTab === "matches" && <MatchPredictions />}
        {activeTab === "pitch" && <PitchAnalysis />}
        {activeTab === "data" && (
          <div className="bg-white p-4 rounded shadow-sm border">
            <h3 className="font-semibold mb-3">Dataset preview</h3>
            {/* Lazy import component to avoid initially increasing bundle size */}
            <DataPreviewLoader />
          </div>
        )}
        {activeTab === "admin" && <AdminPanel />}
      </div>
    </div>
  );
}

function DataPreviewLoader() {
  const Component = React.lazy(() => import('./ODIDataPreview'));
  return (
    <React.Suspense fallback={<div>Loading dataset preview…</div>}>
      <Component />
    </React.Suspense>
  );
}
