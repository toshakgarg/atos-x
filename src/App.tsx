import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import { Toaster } from "react-hot-toast";
import Layout from "./layouts/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import JunctionDetail from "./pages/JunctionDetail";
import Recommendations from "./pages/Recommendations";
import Alerts from "./pages/Alerts";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Simulation from "./pages/Simulation";
import VideoAnalysis from "./pages/VideoAnalysis";
import MultiCityAdmin from "./pages/MultiCityAdmin";
import { TrafficProvider } from "./context/TrafficContext";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <TrafficProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ style: { background: '#1F2937', color: '#fff', border: '1px solid #374151' } }} />
        <Routes>
          <Route path="/" element={!isAuthenticated ? <Login onLogin={() => setIsAuthenticated(true)} /> : <Navigate to="/dashboard" />} />
          
          <Route element={isAuthenticated ? <Layout /> : <Navigate to="/" />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/junction/:id" element={<JunctionDetail />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/simulation" element={<Simulation />} />
            <Route path="/video-analysis" element={<VideoAnalysis />} />
            <Route path="/multi-city" element={<MultiCityAdmin />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </TrafficProvider>
  );
}
