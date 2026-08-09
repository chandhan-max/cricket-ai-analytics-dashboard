import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { CricketDashboard } from "./components/CricketDashboard";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4">
        <h2 className="text-xl font-semibold text-blue-600">Cricket AI Analytics</h2>
        <Authenticated>
          <SignOutButton />
        </Authenticated>
      </header>
      <main className="flex-1 p-4">
        <Content />
      </main>
      <Toaster />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <Authenticated>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Cricket AI Analytics Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {loggedInUser?.email ?? "Cricket Analyst"}! Analyze players, predict matches, and assess pitch conditions.
          </p>
        </div>
        <CricketDashboard />
      </Authenticated>
      
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center min-h-[500px] text-center">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Cricket AI Analytics</h1>
            <p className="text-xl text-gray-600 mb-6">
              Advanced AI-powered cricket analysis platform
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="text-2xl mb-2">🏏</div>
                <h3 className="font-semibold mb-2">Player Analysis</h3>
                <p className="text-sm text-gray-600">AI-powered player performance analysis and predictions</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="text-2xl mb-2">🏟️</div>
                <h3 className="font-semibold mb-2">Pitch Conditions</h3>
                <p className="text-sm text-gray-600">Smart pitch analysis and match outcome predictions</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="text-2xl mb-2">📊</div>
                <h3 className="font-semibold mb-2">Match Predictions</h3>
                <p className="text-sm text-gray-600">Data-driven match predictions and insights</p>
              </div>
            </div>
          </div>
          <div className="w-full max-w-md">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>
    </div>
  );
}
