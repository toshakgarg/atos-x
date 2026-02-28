import { useParams, useNavigate } from "react-router-dom";
import { useTraffic } from "../context/TrafficContext";
import { XAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Activity, AlertTriangle, Navigation, Play, Video, Camera, ShieldAlert } from "lucide-react";
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";

export default function JunctionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trafficData, recommendations, mode } = useTraffic();
  const [, setHistory] = useState<any[]>([]);

  const data = trafficData.find((d) => d.junction_id === id);
  const rec = recommendations.find((r) => r.junction_id === id);

  useEffect(() => {
    if (data) {
      setHistory((prev) => {
        const newHistory = [...prev, { time: new Date().toLocaleTimeString(), queue: data.queue_length_m, speed: data.avg_speed_kmph }];
        return newHistory.slice(-20); // keep last 20 points
      });
    }
  }, [data]);

  const handleApplySimulation = () => {
    toast.success(`Applying recommendations for ${id} to simulation...`);
    setTimeout(() => {
      navigate('/simulation');
    }, 1000);
  };

  const handleViewReconstruction = () => {
    toast.success("Loading full 3D incident reconstruction...");
  };

  if (!data || !rec) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const vehicleData = [
    { name: "Cars", value: data.vehicles.cars },
    { name: "Bikes", value: data.vehicles.bikes },
    { name: "Autos", value: data.vehicles.autos },
    { name: "Buses", value: data.vehicles.buses },
    { name: "Trucks", value: data.vehicles.trucks },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Navigation className="w-6 h-6 mr-3 text-emerald-500" />
          Junction {id}
        </h2>
        <div className="flex space-x-3">
          {data.anomaly !== "none" && (
            <span className="px-4 py-1.5 bg-red-500/20 text-red-500 border border-red-500/50 rounded-full font-semibold uppercase text-sm flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2" />
              {data.anomaly.replace("-", " ")}
            </span>
          )}
          {mode === "DEMO" && (
            <span className="px-4 py-1.5 bg-amber-500/20 text-amber-500 border border-amber-500/50 rounded-full font-semibold uppercase text-sm flex items-center">
              <Video className="w-4 h-4 mr-2" />
              Demo Video Active
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: CCTV & Live Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold text-white flex items-center">
                <Video className="w-4 h-4 mr-2 text-gray-400" />
                {mode === "LIVE" ? "Live CCTV Feed" : "Demo Video Playback"}
              </h3>
              <span className="flex items-center text-xs text-emerald-500 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1 animate-pulse"></span>
                {mode === "LIVE" ? "LIVE" : "PLAYING"}
              </span>
            </div>
            <div className="relative aspect-video bg-gray-900 flex items-center justify-center">
              <img 
                src={`https://picsum.photos/seed/${id}/640/360?blur=2`} 
                alt="CCTV Feed" 
                className="w-full h-full object-cover opacity-60"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 border-2 border-emerald-500/30 m-4 rounded-lg pointer-events-none"></div>
              {/* Mock bounding boxes */}
              <div className="absolute top-1/4 left-1/4 w-12 h-12 border border-emerald-500 bg-emerald-500/20 rounded"></div>
              <div className="absolute top-1/2 left-1/2 w-16 h-16 border border-emerald-500 bg-emerald-500/20 rounded"></div>
              
              {/* Multi-Camera Fusion Overlay */}
              <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] font-mono text-white flex items-center">
                <Camera className="w-3 h-3 mr-1 text-emerald-500" />
                Fusion: {(data as any).fusion_stats?.cameras_active || 2} Cams
              </div>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="font-semibold text-white mb-4">Current Status</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Queue Length</span>
                <span className="text-xl font-bold text-white">{data.queue_length_m}m</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Avg Speed</span>
                <span className="text-xl font-bold text-white">{data.avg_speed_kmph} km/h</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Dominant Flow</span>
                <span className="text-white font-medium bg-gray-700 px-2 py-1 rounded">{data.dominant_direction}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Pedestrians</span>
                <span className="text-white font-medium">{data.pedestrian_count}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column: Charts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <Camera className="w-5 h-5 mr-2 text-blue-500" />
                Multi-Camera Fusion Engine
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Active Cameras</span>
                  <span className="text-white font-bold">{(data as any).fusion_stats?.cameras_active || 2}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Occlusion Reduced</span>
                  <span className="text-emerald-400 font-bold">{(data as any).fusion_stats?.occlusion_reduced || "15%"}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Confidence Boost</span>
                  <span className="text-emerald-400 font-bold">{(data as any).fusion_stats?.confidence_boost || "8%"}</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <ShieldAlert className="w-5 h-5 mr-2 text-red-500" />
                AI Incident Reconstruction
              </h3>
              {data.anomaly === "accident" ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-400">Collision detected. Analyzing trajectories...</p>
                  <div className="h-24 bg-gray-900 rounded border border-gray-700 relative overflow-hidden flex items-center justify-center">
                    <div className="absolute w-full h-0.5 bg-gray-700"></div>
                    <div className="absolute h-full w-0.5 bg-gray-700"></div>
                    <div className="absolute w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                    <div className="absolute w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <button 
                    onClick={handleViewReconstruction}
                    className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm transition-colors"
                  >
                    View Full Reconstruction
                  </button>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <ShieldAlert className="w-8 h-8 text-gray-600 mb-2" />
                  <p className="text-gray-400 text-sm">No recent incidents to reconstruct.</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-white mb-4">Vehicle Composition</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vehicleData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                    <RechartsTooltip cursor={{ fill: '#374151' }} contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }} />
                    <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-white mb-4 flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-emerald-500" />
                  AI Signal Recommendation
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                    <span className="text-gray-400">NS Green</span>
                    <span className="text-emerald-400 font-bold">{rec.recommended_ns_green}s</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                    <span className="text-gray-400">EW Green</span>
                    <span className="text-emerald-400 font-bold">{rec.recommended_ew_green}s</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                    <span className="text-gray-400">Cycle Time</span>
                    <span className="text-white font-bold">{rec.cycle_time}s</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-4 italic">"{rec.reason}"</p>
                  <p className="text-xs text-gray-500">Confidence: {(Number(rec.confidence) * 100).toFixed(0)}%</p>
                </div>
              </div>
              <button 
                onClick={handleApplySimulation}
                className="w-full mt-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center"
              >
                <Play className="w-4 h-4 mr-2" />
                Apply to Simulation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
