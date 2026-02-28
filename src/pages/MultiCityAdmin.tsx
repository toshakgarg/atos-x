import React, { useState } from "react";
import { Globe, Server, Shield, MapPin, Database } from "lucide-react";
import toast from "react-hot-toast";

export default function MultiCityAdmin() {
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "api">("overview");

  const cities = [
    { name: "New Delhi", status: "online", junctions: 124, load: "85%" },
    { name: "Mumbai", status: "online", junctions: 89, load: "92%" },
    { name: "Bengaluru", status: "warning", junctions: 156, load: "98%" },
    { name: "Hyderabad", status: "online", junctions: 72, load: "65%" },
    { name: "Chennai", status: "offline", junctions: 45, load: "0%" },
  ];

  const handleAddCity = () => {
    toast.success("Opening Add City wizard...");
  };

  const handleManageCity = (cityName: string) => {
    toast.success(`Opening management console for ${cityName}...`);
  };

  const handleManageKeys = (apiName: string) => {
    toast.success(`Managing API keys for ${apiName}...`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Globe className="w-6 h-6 mr-3 text-blue-500" />
          Cloud SaaS Multi-City Platform
        </h2>
        <div className="flex space-x-2">
          <button 
            onClick={handleAddCity}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            + Add City
          </button>
        </div>
      </div>

      <div className="flex space-x-4 border-b border-gray-700 pb-2">
        <button 
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${activeTab === "overview" ? "text-blue-500 border-b-2 border-blue-500" : "text-gray-400 hover:text-white"}`}
        >
          Global Overview
        </button>
        <button 
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${activeTab === "users" ? "text-blue-500 border-b-2 border-blue-500" : "text-gray-400 hover:text-white"}`}
        >
          User Roles
        </button>
        <button 
          onClick={() => setActiveTab("api")}
          className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${activeTab === "api" ? "text-blue-500 border-b-2 border-blue-500" : "text-gray-400 hover:text-white"}`}
        >
          Data API Marketplace
        </button>
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-blue-500" />
                City Deployments
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-400">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-900 border-b border-gray-700">
                    <tr>
                      <th className="px-4 py-3">City</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Active Junctions</th>
                      <th className="px-4 py-3">Server Load</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cities.map((city) => (
                      <tr key={city.name} className="border-b border-gray-800 hover:bg-gray-700/50">
                        <td className="px-4 py-4 font-medium text-white">{city.name}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                            city.status === 'online' ? 'bg-emerald-500/20 text-emerald-500' : 
                            city.status === 'warning' ? 'bg-amber-500/20 text-amber-500' : 
                            'bg-red-500/20 text-red-500'
                          }`}>
                            {city.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">{city.junctions}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center">
                            <div className="w-full bg-gray-700 rounded-full h-2.5 mr-2">
                              <div className={`h-2.5 rounded-full ${parseInt(city.load) > 90 ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: city.load }}></div>
                            </div>
                            <span className="text-xs">{city.load}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <button 
                            onClick={() => handleManageCity(city.name)}
                            className="text-blue-500 hover:text-blue-400 font-medium"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <Server className="w-5 h-5 mr-2 text-emerald-500" />
                Global Infrastructure
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Total Cities</span>
                  <span className="text-white font-bold">5</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Total Junctions</span>
                  <span className="text-white font-bold">486</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Global API Requests</span>
                  <span className="text-blue-400 font-bold">1.2M / hr</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="font-semibold text-white mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-purple-500" />
            Role-Based Access Control
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <RoleCard title="Global Admin" desc="Full access to all cities, infrastructure, and billing." count={3} color="bg-purple-500" />
            <RoleCard title="City Admin" desc="Manage junctions, cameras, and settings for a specific city." count={12} color="bg-blue-500" />
            <RoleCard title="Traffic Police" desc="View alerts, digital twin, and override signals." count={450} color="bg-emerald-500" />
            <RoleCard title="Analyst" desc="Read-only access to analytics and historical data." count={28} color="bg-amber-500" />
          </div>
        </div>
      )}

      {activeTab === "api" && (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="font-semibold text-white mb-4 flex items-center">
            <Database className="w-5 h-5 mr-2 text-amber-500" />
            Traffic Data API Marketplace
          </h3>
          <p className="text-gray-400 mb-6 max-w-2xl">
            Monetize city traffic data by providing secure, anonymized API access to logistics companies, ride-sharing services, and urban planners.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-900 p-5 rounded-lg border border-gray-700">
              <h4 className="font-bold text-white mb-2">Real-Time Flow API</h4>
              <p className="text-sm text-gray-400 mb-4">Live speed and queue lengths for routing optimization.</p>
              <div className="flex justify-between items-center">
                <span className="text-emerald-500 font-bold">$0.001 / req</span>
                <button 
                  onClick={() => handleManageKeys("Real-Time Flow API")}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded"
                >
                  Manage Keys
                </button>
              </div>
            </div>
            <div className="bg-gray-900 p-5 rounded-lg border border-gray-700">
              <h4 className="font-bold text-white mb-2">Predictive Demand API</h4>
              <p className="text-sm text-gray-400 mb-4">30-120 min forecasts for ride-share surge pricing.</p>
              <div className="flex justify-between items-center">
                <span className="text-emerald-500 font-bold">$0.005 / req</span>
                <button 
                  onClick={() => handleManageKeys("Predictive Demand API")}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded"
                >
                  Manage Keys
                </button>
              </div>
            </div>
            <div className="bg-gray-900 p-5 rounded-lg border border-gray-700">
              <h4 className="font-bold text-white mb-2">Historical Analytics Dump</h4>
              <p className="text-sm text-gray-400 mb-4">Weekly aggregated data for urban planning.</p>
              <div className="flex justify-between items-center">
                <span className="text-emerald-500 font-bold">$500 / dataset</span>
                <button 
                  onClick={() => handleManageKeys("Historical Analytics Dump")}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded"
                >
                  Manage Keys
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RoleCard({ title, desc, count, color }: { title: string; desc: string; count: number; color: string }) {
  return (
    <div className="bg-gray-900 p-5 rounded-lg border border-gray-700 flex flex-col justify-between">
      <div>
        <div className="flex items-center mb-2">
          <div className={`w-3 h-3 rounded-full ${color} mr-2`}></div>
          <h4 className="font-bold text-white">{title}</h4>
        </div>
        <p className="text-xs text-gray-400 mb-4">{desc}</p>
      </div>
      <div className="flex justify-between items-center border-t border-gray-800 pt-3">
        <span className="text-gray-500 text-xs uppercase font-bold">Active Users</span>
        <span className="text-white font-bold">{count}</span>
      </div>
    </div>
  );
}
