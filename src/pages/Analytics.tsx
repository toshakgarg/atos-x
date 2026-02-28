import { BarChart3, TrendingUp, Zap, Leaf, Clock, Brain } from "lucide-react";
import React, { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useTraffic } from "../context/TrafficContext";
import { getCountryAnalyticsSummary } from "../services/geminiService";

const hourlyData = [
  { time: "00:00", volume: 1200 },
  { time: "04:00", volume: 800 },
  { time: "08:00", volume: 4500 },
  { time: "12:00", volume: 3200 },
  { time: "16:00", volume: 3800 },
  { time: "20:00", volume: 5200 },
  { time: "23:59", volume: 2100 },
];

const congestionData = [
  { junction: "J12", score: 85 },
  { junction: "J14", score: 72 },
  { junction: "J16", score: 68 },
  { junction: "J13", score: 55 },
  { junction: "J15", score: 40 },
];

export default function Analytics() {
  const { mobilityForecasts, country } = useTraffic();
  const [aiSummary, setAiSummary] = useState<string>("Loading AI insights...");

  useEffect(() => {
    const fetchSummary = async () => {
      setAiSummary("Loading AI insights...");
      const summary = await getCountryAnalyticsSummary(country);
      setAiSummary(summary);
    };
    fetchSummary();
  }, [country]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <BarChart3 className="w-6 h-6 mr-3 text-emerald-500" />
          Traffic Analytics Dashboard
        </h2>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white rounded-lg text-sm font-medium transition-colors">
            Today
          </button>
          <button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white rounded-lg text-sm font-medium transition-colors">
            This Week
          </button>
          <button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white rounded-lg text-sm font-medium transition-colors">
            This Month
          </button>
        </div>
      </div>

      <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl flex items-start space-x-4">
        <div className="p-2 bg-emerald-500/20 rounded-lg shrink-0">
          <Brain className="w-6 h-6 text-emerald-500" />
        </div>
        <div>
          <h3 className="text-emerald-500 font-bold mb-1">AI Regional Insight: {country}</h3>
          <p className="text-sm text-gray-300 leading-relaxed">{aiSummary}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Peak Congestion Time" value="08:30 AM" icon={<TrendingUp className="w-5 h-5" />} trend="+12% vs last week" />
        <StatCard title="Est. CO2 Reduction" value="1.2 Tons" icon={<Leaf className="w-5 h-5 text-emerald-500" />} trend="Daily Average" />
        <StatCard title="Fuel Saved" value="450 L" icon={<Zap className="w-5 h-5 text-amber-500" />} trend="Daily Average" />
        <StatCard title="Time Saved/Commuter" value="14 mins" icon={<Clock className="w-5 h-5 text-blue-500" />} trend="Daily Average" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="font-semibold text-white mb-4">Hourly Traffic Volume</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="volume" stroke="#10B981" fillOpacity={1} fill="url(#colorVolume)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="font-semibold text-white mb-4">Top Congested Junctions</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={congestionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9CA3AF" fontSize={12} />
                <YAxis dataKey="junction" type="category" stroke="#9CA3AF" fontSize={12} />
                <Tooltip cursor={{ fill: '#374151' }} contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }} />
                <Bar dataKey="score" fill="#EF4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="font-semibold text-white mb-4">Predictive Mobility Demand</h3>
          <div className="space-y-4">
            {mobilityForecasts.length > 0 ? mobilityForecasts.map((f, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-900 rounded-lg border border-gray-700">
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full ${f.predicted_demand > 50 ? 'bg-red-500' : 'bg-emerald-500'} mr-3`}></div>
                  <span className="text-sm font-medium text-white">{f.time_horizon}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-white block">{f.predicted_demand}% Demand</span>
                  <span className="text-xs text-gray-400">{f.reason}</span>
                </div>
              </div>
            )) : (
              <div className="text-center text-gray-500 py-8">Loading forecasts...</div>
            )}
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
          <h3 className="font-semibold text-white mb-4">Traffic Pattern Genome</h3>
          <div className="space-y-4">
            <GenomeRow label="Market Days (Tue, Fri)" impact="High Congestion 4PM-8PM" color="bg-red-500" />
            <GenomeRow label="School Timings" impact="Moderate Congestion 7AM-9AM, 2PM-4PM" color="bg-amber-500" />
            <GenomeRow label="Office Rush" impact="High Congestion 9AM-11AM, 6PM-8PM" color="bg-red-500" />
            <GenomeRow label="Weekend Changes" impact="Smooth Flow, Late Evening Peaks" color="bg-emerald-500" />
            <GenomeRow label="Rain Patterns" impact="-15% Avg Speed, +20% Queue Length" color="bg-blue-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string; value: string; icon: React.ReactNode; trend: string }) {
  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex flex-col justify-between h-32">
      <div className="flex justify-between items-start">
        <p className="text-sm font-medium text-gray-400">{title}</p>
        <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center text-gray-400">
          {icon}
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        <p className="text-xs text-gray-500">{trend}</p>
      </div>
    </div>
  );
}

function GenomeRow({ label, impact, color }: { label: string; impact: string; color: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-900 rounded-lg border border-gray-700">
      <div className="flex items-center">
        <div className={`w-2 h-2 rounded-full ${color} mr-3`}></div>
        <span className="text-sm font-medium text-white">{label}</span>
      </div>
      <span className="text-xs text-gray-400">{impact}</span>
    </div>
  );
}
