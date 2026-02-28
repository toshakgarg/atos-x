import React, { useState } from "react";
import { Settings as SettingsIcon, Camera, MapPin, Bell, Shield, Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";

export default function Settings() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  const handleEdit = (feed: string) => {
    toast.success(`Editing configuration for ${feed}`);
  };

  const handleRemove = (feed: string) => {
    toast.error(`Removed feed ${feed}`);
  };

  const handleAddFeed = () => {
    toast.success("Opening new CCTV feed wizard...");
  };

  const toggleTheme = (newTheme: "dark" | "light") => {
    setTheme(newTheme);
    toast.success(`Theme changed to ${newTheme} mode`);
  };

  const toggleAlerts = () => {
    setAlertsEnabled(!alertsEnabled);
    toast.success(`Real-time alerts ${!alertsEnabled ? 'enabled' : 'disabled'}`);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <SettingsIcon className="w-6 h-6 mr-3 text-emerald-500" />
          System Settings
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Settings Navigation */}
        <div className="md:col-span-1 space-y-2">
          <SettingsTab icon={<Camera className="w-5 h-5" />} label="CCTV Feeds" active />
          <SettingsTab icon={<MapPin className="w-5 h-5" />} label="Junction Metadata" />
          <SettingsTab icon={<Bell className="w-5 h-5" />} label="Alert Preferences" />
          <SettingsTab icon={<Shield className="w-5 h-5" />} label="Admin & Security" />
        </div>

        {/* Settings Content */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">CCTV Feed Configuration</h3>
            
            <div className="space-y-4">
              <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">J12 - Main Square</p>
                  <p className="text-sm text-gray-400">rtsp://camera1.atos.local/live</p>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit("J12")} className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors">Edit</button>
                  <button onClick={() => handleRemove("J12")} className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-500 text-sm rounded transition-colors">Remove</button>
                </div>
              </div>
              
              <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">J13 - North Avenue</p>
                  <p className="text-sm text-gray-400">rtsp://camera2.atos.local/live</p>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit("J13")} className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors">Edit</button>
                  <button onClick={() => handleRemove("J13")} className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-500 text-sm rounded transition-colors">Remove</button>
                </div>
              </div>

              <button onClick={handleAddFeed} className="w-full py-3 border-2 border-dashed border-gray-600 hover:border-emerald-500 text-gray-400 hover:text-emerald-500 rounded-lg font-medium transition-colors flex items-center justify-center">
                + Add New CCTV Feed
              </button>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Appearance & Preferences</h3>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">App Theme</p>
                  <p className="text-sm text-gray-400">Select your preferred interface theme</p>
                </div>
                <div className="flex bg-gray-900 rounded-lg p-1 border border-gray-700">
                  <button 
                    onClick={() => toggleTheme("light")}
                    className={`p-2 rounded-md transition-colors ${theme === "light" ? "bg-gray-700 text-white" : "text-gray-500 hover:text-gray-300"}`}
                  >
                    <Sun className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => toggleTheme("dark")}
                    className={`p-2 rounded-md transition-colors ${theme === "dark" ? "bg-gray-700 text-white" : "text-gray-500 hover:text-gray-300"}`}
                  >
                    <Moon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">Real-time Alerts</p>
                  <p className="text-sm text-gray-400">Receive notifications for critical incidents</p>
                </div>
                <button 
                  onClick={toggleAlerts}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${alertsEnabled ? 'bg-emerald-500' : 'bg-gray-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${alertsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">API Logs</h3>
            <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 h-48 overflow-y-auto font-mono text-xs text-gray-400 space-y-2">
              <p><span className="text-emerald-500">[2026-02-27T11:32:15]</span> GET /api/traffic/J12 200 OK</p>
              <p><span className="text-emerald-500">[2026-02-27T11:32:16]</span> WS /stream connected</p>
              <p><span className="text-emerald-500">[2026-02-27T11:32:18]</span> POST /api/recommendations/apply 200 OK</p>
              <p><span className="text-amber-500">[2026-02-27T11:32:20]</span> WARN /api/cv/model latency &gt; 500ms</p>
              <p><span className="text-emerald-500">[2026-02-27T11:32:22]</span> GET /api/alerts 200 OK</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsTab({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <button className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${active ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "text-gray-400 hover:bg-gray-800 hover:text-white border border-transparent"}`}>
      {icon}
      <span className="ml-3 font-medium">{label}</span>
    </button>
  );
}
