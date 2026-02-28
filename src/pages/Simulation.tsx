import React, { useState } from "react";
import { PlaySquare, Settings2, AlertTriangle, CloudRain, ShieldAlert, Activity, Users, Car, Zap } from "lucide-react";
import { useTraffic } from "../context/TrafficContext";
import { generateSimulationImpact } from "../services/geminiService";
import toast from "react-hot-toast";

export default function Simulation() {
  const { country } = useTraffic();
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);

  const scenarios = [
    { id: "green-time", name: "Green Time Modification", icon: <Settings2 className="w-5 h-5" />, desc: "Test +10s or -10s on specific junctions." },
    { id: "accident", name: "Accident Injection", icon: <AlertTriangle className="w-5 h-5" />, desc: "Simulate a collision at a major intersection." },
    { id: "road-closure", name: "Road Closure", icon: <AlertTriangle className="w-5 h-5" />, desc: "Simulate a major arterial block." },
    { id: "vip-convoy", name: "VIP Convoy", icon: <Car className="w-5 h-5" />, desc: "Create a rolling green wave for a VIP." },
    { id: "emergency", name: "Emergency Corridor", icon: <ShieldAlert className="w-5 h-5" />, desc: "Clear path for Ambulance/Fire." },
    { id: "weather", name: "Rain/Fog Slowdown", icon: <CloudRain className="w-5 h-5" />, desc: "Reduce visibility and average speeds by 20%." },
    { id: "parade", name: "Parade/Festival Crowd", icon: <Users className="w-5 h-5" />, desc: "Simulate large pedestrian volumes." },
    { id: "pedestrian", name: "Pedestrian Overflows", icon: <Users className="w-5 h-5" />, desc: "Simulate jaywalking and crosswalk surges." },
  ];

  const handleRunSimulation = async () => {
    if (!activeScenario) return;
    setIsSimulating(true);
    setSimulationResult(null);
    
    const scenarioObj = scenarios.find(s => s.id === activeScenario);
    const scenarioName = scenarioObj ? scenarioObj.name : activeScenario;

    const toastId = toast.loading(`Running simulation for ${scenarioName} in ${country}...`);
    
    try {
      const result = await generateSimulationImpact(scenarioName, country);
      setSimulationResult(result);
      toast.success("Simulation completed successfully!", { id: toastId });
    } catch (error) {
      toast.error("Simulation failed. Using fallback data.", { id: toastId });
      setSimulationResult({
        impact: "High",
        queueIncrease: "+45m",
        delay: "+12 mins",
        recommendation: "Reroute traffic via Ring Road",
        co2Impact: "+12% Emissions"
      });
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <PlaySquare className="w-6 h-6 mr-3 text-emerald-500" />
          AI Traffic Simulation Engine
        </h2>
        <button 
          onClick={handleRunSimulation}
          disabled={!activeScenario || isSimulating}
          className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center ${
            !activeScenario || isSimulating 
              ? "bg-gray-700 text-gray-500 cursor-not-allowed" 
              : "bg-emerald-600 hover:bg-emerald-700 text-white"
          }`}
        >
          {isSimulating ? (
            <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div> Running...</>
          ) : (
            <><Zap className="w-4 h-4 mr-2" /> Run Simulation</>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
          <h3 className="text-lg font-semibold text-white mb-4 sticky top-0 bg-gray-900 py-2 z-10">"What-If" Scenarios</h3>
          {scenarios.map((s) => (
            <div 
              key={s.id}
              onClick={() => { setActiveScenario(s.id); setSimulationResult(null); }}
              className={`p-4 rounded-xl border cursor-pointer transition-colors ${activeScenario === s.id ? "bg-emerald-500/10 border-emerald-500" : "bg-gray-800 border-gray-700 hover:bg-gray-700"}`}
            >
              <div className="flex items-center mb-2">
                <div className={`p-2 rounded-lg mr-3 ${activeScenario === s.id ? "bg-emerald-500/20 text-emerald-500" : "bg-gray-700 text-gray-400"}`}>
                  {s.icon}
                </div>
                <h4 className="font-semibold text-white">{s.name}</h4>
              </div>
              <p className="text-sm text-gray-400">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 bg-gray-800 rounded-xl border border-gray-700 p-6 flex flex-col min-h-[500px]">
          {activeScenario ? (
            <div className="w-full h-full flex flex-col">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-700">
                <div>
                  <h3 className="text-xl font-bold text-white">Simulation Parameters</h3>
                  <p className="text-emerald-500 font-medium">{scenarios.find(s => s.id === activeScenario)?.name}</p>
                </div>
                <span className="px-3 py-1 bg-blue-500/20 text-blue-500 rounded-full text-xs font-bold border border-blue-500/30 font-mono">
                  atosSimulationEngine()
                </span>
              </div>
              
              <div className="flex-1 bg-gray-900 rounded-lg border border-gray-700 p-6 flex flex-col">
                {isSimulating ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                    <h4 className="text-xl font-bold text-white mb-2">Running SUMO-Style Simulation</h4>
                    <p className="text-gray-400 max-w-md">Calculating network-wide impacts, rerouting probabilities, and queue propagation...</p>
                  </div>
                ) : simulationResult ? (
                  <div className="flex-1 flex flex-col justify-center">
                    <h4 className="text-xl font-bold text-white mb-6 text-center">Simulation Results</h4>
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-center">
                        <p className="text-gray-400 text-sm mb-1">Network Impact</p>
                        <p className="text-2xl font-bold text-red-500">{simulationResult.impact}</p>
                      </div>
                      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-center">
                        <p className="text-gray-400 text-sm mb-1">Avg Queue Increase</p>
                        <p className="text-2xl font-bold text-amber-500">{simulationResult.queueIncrease}</p>
                      </div>
                      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-center">
                        <p className="text-gray-400 text-sm mb-1">Travel Time Delay</p>
                        <p className="text-2xl font-bold text-amber-500">{simulationResult.delay}</p>
                      </div>
                      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 text-center">
                        <p className="text-gray-400 text-sm mb-1">Environmental Impact</p>
                        <p className="text-2xl font-bold text-red-500">{simulationResult.co2Impact}</p>
                      </div>
                    </div>
                    <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-lg">
                      <h5 className="font-bold text-emerald-500 mb-2 flex items-center">
                        <Activity className="w-4 h-4 mr-2" />
                        AI Recommendation
                      </h5>
                      <p className="text-white">{simulationResult.recommendation}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <Activity className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-white mb-2">Ready to Simulate</h4>
                    <p className="text-gray-400 max-w-md">
                      Click "Run Simulation" to execute the <code className="text-emerald-500 bg-emerald-500/10 px-1 rounded">atosSimulationEngine()</code> and view projected impacts on the city grid.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <PlaySquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">Select a Scenario</h3>
              <p className="text-gray-400 max-w-sm">
                Choose a "What-If" scenario from the left to configure and run the SUMO-style simulation engine.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
