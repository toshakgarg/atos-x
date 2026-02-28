import { useTraffic } from "../context/TrafficContext";
import { Activity, CheckCircle2, Clock, Navigation } from "lucide-react";
import toast from "react-hot-toast";

export default function Recommendations() {
  const { recommendations, trafficData } = useTraffic();

  const handleApplyAll = () => {
    toast.success("Applying all AI recommendations safely...");
    setTimeout(() => {
      toast.success("All signals synchronized with new timings.");
    }, 1500);
  };

  const handlePreviewImpact = (junctionId: string) => {
    toast.loading(`Simulating impact for Junction ${junctionId}...`, { duration: 2000 });
    setTimeout(() => {
      toast.success(`Simulation complete. Expected queue reduction: 15%.`);
    }, 2000);
  };

  const handleActivateGreenWave = () => {
    toast.loading("Activating Green Wave corridor...", { duration: 2000 });
    setTimeout(() => {
      toast.success("Green Wave active on Main Arterial Road.");
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Activity className="w-6 h-6 mr-3 text-emerald-500" />
          AI Signal Recommendations
        </h2>
        <button 
          onClick={handleApplyAll}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
        >
          Apply All Safely
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of Recommendations */}
        <div className="lg:col-span-2 space-y-4">
          {recommendations.map((rec) => {
            const data = trafficData.find((d) => d.junction_id === rec.junction_id);
            return (
              <div key={rec.junction_id} className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex flex-col sm:flex-row gap-6">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center">
                      <Navigation className="w-5 h-5 mr-2 text-gray-400" />
                      Junction {rec.junction_id}
                    </h3>
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold border border-emerald-500/20">
                      {(Number(rec.confidence) * 100).toFixed(0)}% Confidence
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-900 p-3 rounded-lg border border-gray-700">
                      <p className="text-sm text-gray-400 mb-1">NS Green</p>
                      <p className="text-2xl font-bold text-emerald-400">{rec.recommended_ns_green}s</p>
                    </div>
                    <div className="bg-gray-900 p-3 rounded-lg border border-gray-700">
                      <p className="text-sm text-gray-400 mb-1">EW Green</p>
                      <p className="text-2xl font-bold text-emerald-400">{rec.recommended_ew_green}s</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-300 italic">
                    <span className="font-semibold text-gray-400 not-italic mr-2">Reason:</span>
                    {rec.reason}
                  </p>
                </div>

                <div className="sm:w-48 flex flex-col justify-between border-l border-gray-700 pl-6">
                  <div className="space-y-2">
                    <p className="text-sm text-gray-400 flex items-center justify-between">
                      Queue <span className="text-white font-medium">{data?.queue_length_m}m</span>
                    </p>
                    <p className="text-sm text-gray-400 flex items-center justify-between">
                      Speed <span className="text-white font-medium">{data?.avg_speed_kmph} km/h</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => handlePreviewImpact(rec.junction_id)}
                    className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors mt-4"
                  >
                    Preview Impact
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Smart Corridor Visualizer */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="font-semibold text-white mb-4 flex items-center">
              <CheckCircle2 className="w-5 h-5 mr-2 text-emerald-500" />
              Smart Corridor Sync
            </h3>
            <p className="text-sm text-gray-400 mb-6">
              AI has detected a potential "Green Wave" optimization along the Main Arterial Road (J12 → J14 → J16).
            </p>
            
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-700"></div>
              <div className="space-y-6 relative">
                {["J12", "J14", "J16"].map((j, i) => (
                  <div key={j} className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center z-10">
                      <span className="text-xs font-bold text-emerald-500">{i + 1}</span>
                    </div>
                    <div className="ml-4 bg-gray-900 p-3 rounded-lg border border-gray-700 flex-1">
                      <p className="font-medium text-white">{j}</p>
                      <p className="text-xs text-gray-400">Offset: +{i * 12}s</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={handleActivateGreenWave}
              className="w-full mt-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
            >
              Activate Green Wave
            </button>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="font-semibold text-white mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-amber-500" />
              Ghost Congestion Prediction
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Predicting spillover at J13 in 8 minutes due to high NS load from J12.
            </p>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
              <p className="text-amber-500 font-medium text-sm">Action Taken:</p>
              <p className="text-amber-400/80 text-sm mt-1">Increased J13 NS Green by 12s preemptively.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
