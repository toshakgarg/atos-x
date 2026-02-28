import { Outlet, NavLink, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import { Activity, Map, AlertTriangle, BarChart3, Settings, Bell, Menu, PlaySquare, Globe, Upload, Video } from "lucide-react";
import { useTraffic } from "../context/TrafficContext";
import toast from "react-hot-toast";
import Chatbot from "../components/Chatbot";

export default function Layout() {
  const { connected, alerts, mode, setMode } = useTraffic();
  const unreadAlerts = alerts.length;
  const [showUpload, setShowUpload] = useState(false);
  const navigate = useNavigate();

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setMode("DEMO");
      setShowUpload(false);
      navigate("/video-analysis");
    }
  };

  const handleGlobalAdminClick = () => {
    navigate("/multi-city");
    toast.success("Switched to Global Admin view");
  };

  const handleProfileClick = () => {
    toast.success("Opening User Profile settings...");
  };

  const handleAlertsClick = () => {
    navigate("/alerts");
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-700">
          <Activity className="w-6 h-6 text-emerald-500 mr-2" />
          <span className="text-xl font-bold tracking-tight text-white">ATOS-X</span>
        </div>
        
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <NavItem to="/dashboard" icon={<Map className="w-5 h-5" />} label="Digital Twin" />
          <NavItem to="/recommendations" icon={<Activity className="w-5 h-5" />} label="AI Recommendations" />
          <NavItem to="/simulation" icon={<PlaySquare className="w-5 h-5" />} label="Simulation Engine" />
          <NavItem to="/video-analysis" icon={<Video className="w-5 h-5" />} label="Video Analysis" />
          <NavItem 
            to="/alerts" 
            icon={<AlertTriangle className="w-5 h-5" />} 
            label="Alerts & Incidents" 
            badge={unreadAlerts > 0 ? unreadAlerts : undefined} 
          />
          <NavItem to="/analytics" icon={<BarChart3 className="w-5 h-5" />} label="Analytics" />
          <NavItem to="/multi-city" icon={<Globe className="w-5 h-5" />} label="Multi-City Admin" />
          <NavItem to="/settings" icon={<Settings className="w-5 h-5" />} label="Settings" />
        </nav>
        
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${connected ? "bg-emerald-500" : "bg-red-500"}`}></div>
            <span className="text-sm text-gray-400">{connected ? "System Online" : "Disconnected"}</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6">
          <div className="flex items-center">
            <button className="lg:hidden text-gray-400 hover:text-white mr-4">
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-4">
              <h1 className="text-lg font-semibold text-white">Global Traffic Dashboard</h1>
              <div className="flex items-center space-x-2 bg-gray-900 rounded-lg p-1 border border-gray-700">
                <button 
                  onClick={() => setMode("LIVE")}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${mode === "LIVE" ? "bg-emerald-500/20 text-emerald-500" : "text-gray-400 hover:text-white"}`}
                >
                  Live CCTV
                </button>
                <button 
                  onClick={() => setShowUpload(true)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${mode === "DEMO" ? "bg-amber-500/20 text-amber-500" : "text-gray-400 hover:text-white"}`}
                >
                  Demo Video
                </button>
              </div>
              {mode === "DEMO" && (
                <span className="px-2 py-1 bg-amber-500 text-black text-xs font-bold rounded animate-pulse flex items-center">
                  <Video className="w-3 h-3 mr-1" />
                  DEMO MODE ACTIVE
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleGlobalAdminClick}
              className="flex items-center text-gray-400 hover:text-white mr-4 transition-colors"
            >
              <Globe className="w-4 h-4 mr-1" />
              <span className="text-sm">Global Admin</span>
            </button>
            <button 
              onClick={handleAlertsClick}
              className="relative text-gray-400 hover:text-white transition-colors"
            >
              <Bell className="w-6 h-6" />
              {unreadAlerts > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unreadAlerts > 99 ? "99+" : unreadAlerts}
                </span>
              )}
            </button>
            <button 
              onClick={handleProfileClick}
              className="w-8 h-8 rounded-full bg-gray-600 hover:bg-gray-500 flex items-center justify-center transition-colors"
            >
              <span className="text-sm font-medium text-white">A</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6 bg-gray-900 relative">
          {showUpload && (
            <div className="absolute inset-0 z-50 bg-gray-900/80 backdrop-blur flex items-center justify-center">
              <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 max-w-md w-full">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                  <Upload className="w-5 h-5 mr-2 text-emerald-500" />
                  Upload Traffic Video
                </h3>
                <p className="text-gray-400 text-sm mb-6">
                  Upload a .mp4, .mov, or .avi file to simulate traffic analysis in Demo Mode.
                </p>
                <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-emerald-500 transition-colors">
                  <input 
                    type="file" 
                    id="video-upload" 
                    className="hidden" 
                    accept=".mp4,.mov,.avi"
                    onChange={handleVideoUpload}
                  />
                  <label htmlFor="video-upload" className="cursor-pointer flex flex-col items-center">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-emerald-500 font-medium">Click to browse</span>
                    <span className="text-gray-500 text-xs mt-1">or drag and drop</span>
                  </label>
                </div>
                <div className="mt-6 flex justify-end">
                  <button 
                    onClick={() => setShowUpload(false)}
                    className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
          <Outlet />
        </div>
      </main>
      <Chatbot />
    </div>
  );
}

function NavItem({ to, icon, label, badge }: { to: string; icon: React.ReactNode; label: string; badge?: number }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
          isActive
            ? "bg-emerald-500/10 text-emerald-400"
            : "text-gray-400 hover:bg-gray-700 hover:text-white"
        }`
      }
    >
      <div className="flex items-center space-x-3">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      {badge !== undefined && badge > 0 && (
        <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </NavLink>
  );
}
