import React, { createContext, useContext, useEffect, useState } from "react";

export interface TrafficData {
  junction_id: string;
  timestamp: string;
  vehicles: {
    cars: number;
    bikes: number;
    autos: number;
    buses: number;
    trucks: number;
  };
  avg_speed_kmph: number;
  queue_length_m: number;
  dominant_direction: string;
  pedestrian_count: number;
  anomaly: string;
  weather_visibility: string;
}

export interface Recommendation {
  junction_id: string;
  recommended_ns_green: number;
  recommended_ew_green: number;
  cycle_time: number;
  reason: string;
  confidence: string;
}

export interface Alert {
  id: string;
  timestamp: string;
  junction_id: string;
  type: string;
  severity: "critical" | "warning";
  recommended_action: string;
}

export interface MobilityForecast {
  time_horizon: string;
  predicted_demand: number;
  reason: string;
}

interface TrafficContextType {
  trafficData: TrafficData[];
  recommendations: Recommendation[];
  alerts: Alert[];
  mobilityForecasts: MobilityForecast[];
  connected: boolean;
  mode: "LIVE" | "DEMO";
  setMode: (mode: "LIVE" | "DEMO") => void;
  country: string;
  setCountry: (country: string) => void;
}

const TrafficContext = createContext<TrafficContextType>({
  trafficData: [],
  recommendations: [],
  alerts: [],
  mobilityForecasts: [],
  connected: false,
  mode: "LIVE",
  setMode: () => {},
  country: "India",
  setCountry: () => {},
});

export const useTraffic = () => useContext(TrafficContext);

export const TrafficProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trafficData, setTrafficData] = useState<TrafficData[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [mobilityForecasts, setMobilityForecasts] = useState<MobilityForecast[]>([]);
  const [connected, setConnected] = useState(false);
  const [mode, setMode] = useState<"LIVE" | "DEMO">("LIVE");
  const [country, setCountry] = useState("India");

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/api/ws?country=${country}&mode=${mode}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("Connected to WebSocket");
      setConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === "TRAFFIC_UPDATE") {
          setTrafficData(message.data.trafficData);
          setRecommendations(message.data.recommendations);
          setMobilityForecasts(message.data.mobilityForecasts || []);
          
          // Append new alerts and keep the last 50
          setAlerts((prev) => {
            const newAlerts = [...message.data.alerts, ...prev];
            return newAlerts.slice(0, 50);
          });
        }
      } catch (e) {
        console.error("Error parsing WebSocket message", e);
      }
    };

    ws.onclose = () => {
      console.log("Disconnected from WebSocket");
      setConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [country, mode]);

  return (
    <TrafficContext.Provider value={{ trafficData, recommendations, alerts, mobilityForecasts, connected, mode, setMode, country, setCountry }}>
      {children}
    </TrafficContext.Provider>
  );
};
