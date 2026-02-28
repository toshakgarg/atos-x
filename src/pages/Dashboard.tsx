import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, useMap, Marker } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import { useTraffic, TrafficData } from "../context/TrafficContext";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet.heat";
import { Activity, AlertTriangle, Car, Clock, Navigation, Globe, ShieldCheck, CloudRain } from "lucide-react";
import toast from "react-hot-toast";

const JUNCTION_COORDS: Record<string, [number, number]> = {
  J12: [28.6139, 77.209],
  J13: [28.615, 77.215],
  J14: [28.618, 77.21],
  J15: [28.62, 77.205],
  J16: [28.61, 77.2],
};

const WEATHER_CONDITIONS: Record<string, { type: string, icon: string }> = {
  J12: { type: 'Rainy', icon: '🌧️' },
  J13: { type: 'Sunny', icon: '☀️' },
  J14: { type: 'Foggy', icon: '🌫️' },
  J15: { type: 'Cloudy', icon: '☁️' },
  J16: { type: 'Thunderstorm', icon: '⛈️' },
};

const createWeatherIcon = (icon: string) => L.divIcon({
  html: `<div style="font-size: 24px; filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5)); text-align: center;">${icon}</div>`,
  className: 'weather-icon',
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

function HeatmapLayer({ data }: { data: TrafficData[] }) {
  const map = useMap();

  useEffect(() => {
    const points = data.map(d => {
      const coords = JUNCTION_COORDS[d.junction_id];
      if (!coords) return null;
      
      const totalVehicles = d.vehicles.cars + d.vehicles.bikes + d.vehicles.autos + d.vehicles.buses + d.vehicles.trucks;
      // Calculate intensity based on vehicle count and speed
      // High density, low speed -> high intensity (red)
      // Low density, high speed -> low intensity (green)
      const intensity = Math.min(0.8, (totalVehicles / 60) * (40 / Math.max(15, d.avg_speed_kmph)));
      
      return [coords[0], coords[1], intensity] as [number, number, number];
    }).filter(Boolean) as [number, number, number][];

    const heatLayer = (L as any).heatLayer(points, {
      radius: 50,
      blur: 40,
      maxZoom: 14,
      gradient: {
        0.4: 'rgba(16, 185, 129, 0.4)', // soft green
        0.7: 'rgba(245, 158, 11, 0.5)', // soft yellow
        1.0: 'rgba(239, 68, 68, 0.6)'   // soft red
      }
    }).addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, data]);

  return null;
}

export default function Dashboard() {
  const { trafficData, alerts, country, setCountry } = useTraffic();
  const navigate = useNavigate();
  const [showWeather, setShowWeather] = useState(false);

  const getSeverityColor = (data: TrafficData) => {
    if (data.anomaly !== "none") return "#ef4444"; // red
    if (data.queue_length_m > 100) return "#f59e0b"; // yellow
    return "#10b981"; // green
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCountry = e.target.value;
    setCountry(newCountry);
    toast.success(`Adaptation Engine updated for ${newCountry} compliance rules.`);
  };

  const toggleWeather = () => {
    setShowWeather(!showWeather);
    if (!showWeather) {
      toast.success("Weather layer activated.");
    } else {
      toast("Weather layer deactivated.", { icon: "☁️" });
    }
  };

  const totalVehicles = trafficData.reduce(
    (acc, curr) =>
      acc + curr.vehicles.cars + curr.vehicles.bikes + curr.vehicles.autos + curr.vehicles.buses + curr.vehicles.trucks,
    0
  );

  const avgSpeed =
    trafficData.length > 0
      ? Math.round(trafficData.reduce((acc, curr) => acc + curr.avg_speed_kmph, 0) / trafficData.length)
      : 0;

  return (
    <div className="space-y-6">
      {/* Global Adaptation Engine Bar */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-4 flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center space-x-4 mb-4 md:mb-0">
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <Globe className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <h3 className="text-white font-bold flex items-center">
              Global Adaptation Engine
              <span className="ml-2 px-2 py-0.5 bg-emerald-500/20 text-emerald-500 text-[10px] uppercase font-bold rounded border border-emerald-500/30">Active</span>
            </h3>
            <p className="text-xs text-gray-400">Zero-Shot learning applied to local traffic patterns & anomalies.</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center text-sm text-gray-300 bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-700">
            <ShieldCheck className="w-4 h-4 mr-2 text-emerald-500" />
            Compliance Ruleset Loaded
          </div>
          <select 
            value={country}
            onChange={handleCountryChange}
            className="bg-gray-900 border border-gray-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2"
          >
            <option value="India">India (Asia)</option>
            <option value="USA">USA (North America)</option>
            <option value="UAE">UAE (Middle East)</option>
            <option value="Kenya">Kenya (Africa)</option>
          </select>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Vehicles" value={totalVehicles.toString()} icon={<Car className="w-5 h-5" />} />
        <StatCard title="Avg City Speed" value={`${avgSpeed} km/h`} icon={<Activity className="w-5 h-5" />} />
        <StatCard title="Active Incidents" value={alerts.length.toString()} icon={<AlertTriangle className="w-5 h-5" />} />
        <StatCard title="Junctions Online" value={trafficData.length.toString()} icon={<Navigation className="w-5 h-5" />} />
      </div>

      {/* Map Section */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden h-[600px] relative">
        <div className="absolute top-4 left-4 z-[1000] bg-gray-900/90 backdrop-blur p-4 rounded-lg border border-gray-700 shadow-xl">
          <h3 className="text-white font-semibold mb-2">Live Digital Twin</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div> Smooth Flow</div>
            <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div> Moderate Congestion</div>
            <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div> Incident / Severe</div>
          </div>
        </div>

        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
          <button
            onClick={toggleWeather}
            className={`p-3 rounded-lg border shadow-xl backdrop-blur flex items-center transition-colors ${showWeather ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-gray-900/90 border-gray-700 text-gray-400 hover:text-white'}`}
            title="Toggle Weather Layer"
          >
            <CloudRain className="w-5 h-5 mr-2" />
            <span className="text-sm font-semibold">{showWeather ? 'Weather: ON' : 'Weather: OFF'}</span>
          </button>
        </div>

        <MapContainer center={[28.6139, 77.209]} zoom={14} className="w-full h-full z-0" zoomControl={false}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          <HeatmapLayer data={trafficData} />
          {trafficData.map((data) => {
            const coords = JUNCTION_COORDS[data.junction_id];
            if (!coords) return null;

            return (
              <React.Fragment key={data.junction_id}>
                <CircleMarker
                  center={coords}
                  radius={12}
                  pathOptions={{
                    color: getSeverityColor(data),
                    fillColor: getSeverityColor(data),
                    fillOpacity: 0.7,
                    weight: 2,
                  }}
                  eventHandlers={{
                    click: () => navigate(`/junction/${data.junction_id}`),
                  }}
                >
                  <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                    <div className="text-gray-900 font-medium">
                      <p className="font-bold border-b pb-1 mb-1">{data.junction_id}</p>
                      <p>Speed: {data.avg_speed_kmph} km/h</p>
                      <p>Queue: {data.queue_length_m} m</p>
                      {data.anomaly !== "none" && <p className="text-red-600 font-bold uppercase text-xs mt-1">{data.anomaly}</p>}
                    </div>
                  </Tooltip>
                </CircleMarker>
                
                {showWeather && WEATHER_CONDITIONS[data.junction_id] && (
                  <Marker 
                    position={[coords[0] + 0.0015, coords[1] + 0.0015]} 
                    icon={createWeatherIcon(WEATHER_CONDITIONS[data.junction_id].icon)}
                  >
                    <Tooltip direction="right" offset={[10, 0]} opacity={1}>
                      <div className="text-gray-900 font-bold">
                        {WEATHER_CONDITIONS[data.junction_id].type}
                      </div>
                    </Tooltip>
                  </Marker>
                )}
              </React.Fragment>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-400 mb-1">{title}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
      </div>
      <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center text-emerald-500">
        {icon}
      </div>
    </div>
  );
}
