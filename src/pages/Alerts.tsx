import { useTraffic } from "../context/TrafficContext";
import { AlertTriangle, Clock, MapPin, Search } from "lucide-react";
import { useState } from "react";

export default function Alerts() {
  const { alerts } = useTraffic();
  const [filter, setFilter] = useState<"all" | "critical" | "warning">("all");

  const filteredAlerts = alerts.filter(a => filter === "all" || a.severity === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <AlertTriangle className="w-6 h-6 mr-3 text-red-500" />
          Alerts & Incidents
        </h2>
        
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search alerts..." 
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex bg-gray-800 rounded-lg border border-gray-700 p-1">
            <button 
              onClick={() => setFilter("all")}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${filter === "all" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-white"}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilter("critical")}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${filter === "critical" ? "bg-red-500/20 text-red-500" : "text-gray-400 hover:text-white"}`}
            >
              Critical
            </button>
            <button 
              onClick={() => setFilter("warning")}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${filter === "warning" ? "bg-amber-500/20 text-amber-500" : "text-gray-400 hover:text-white"}`}
            >
              Warning
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {filteredAlerts.length === 0 ? (
            <div className="bg-gray-800 p-12 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-gray-600" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">No active alerts</h3>
              <p className="text-gray-400 max-w-sm">
                The system has not detected any anomalies matching your current filters.
              </p>
            </div>
          ) : (
            filteredAlerts.map((alert) => (
              <div key={alert.id} className={`bg-gray-800 p-6 rounded-xl border-l-4 ${alert.severity === 'critical' ? 'border-l-red-500' : 'border-l-amber-500'} border-y border-r border-gray-700 flex flex-col sm:flex-row gap-6`}>
                <div className="w-full sm:w-48 h-32 bg-gray-900 rounded-lg overflow-hidden relative shrink-0">
                  <img 
                    src={`https://picsum.photos/seed/${alert.id}/320/240?blur=1`} 
                    alt="Incident Snapshot" 
                    className="w-full h-full object-cover opacity-70"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 border border-gray-700 rounded-lg pointer-events-none"></div>
                  <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] font-mono text-white">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                        {alert.type.replace("-", " ")}
                      </h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                        alert.severity === 'critical' ? 'bg-red-500/20 text-red-500 border border-red-500/30' : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-400 mb-4 space-x-4">
                      <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> Junction {alert.junction_id}</span>
                      <span className="flex items-center"><Clock className="w-4 h-4 mr-1" /> {new Date(alert.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-900 p-3 rounded-lg border border-gray-700">
                    <p className="text-sm text-gray-400 mb-1">Recommended Action:</p>
                    <p className="text-white font-medium">{alert.recommended_action}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="font-semibold text-white mb-4">Alert Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                <span className="text-gray-400 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div> Critical
                </span>
                <span className="text-white font-bold">{alerts.filter(a => a.severity === 'critical').length}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                <span className="text-gray-400 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mr-2"></div> Warning
                </span>
                <span className="text-white font-bold">{alerts.filter(a => a.severity === 'warning').length}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                <span className="text-gray-400 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div> Total
                </span>
                <span className="text-white font-bold">{alerts.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
