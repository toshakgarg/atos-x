import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";

const PORT = 3000;

// Global Anomaly Profiles
const globalAnomalyProfiles: Record<string, string[]> = {
  "USA": ["jaywalking", "bicycle-lane-misuse", "bus-lane-intrusion", "zebra-crossing-violation", "wrong-way", "stoppage", "accident"],
  "India": ["triple-riding", "helmet-violation", "auto-rickshaw-violation", "wrong-way-bikes", "wrong-way", "stoppage", "accident", "pedestrian-surge"],
  "MiddleEast": ["sand-visibility-drop", "high-speed-corridor-risk", "wrong-way", "stoppage", "accident"],
  "Africa": ["roadside-vendor-obstruction", "motorcycle-surge", "wrong-way", "stoppage", "accident"]
};

// Universal Traffic Compliance Engine
function TrafficComplianceEngine(country: string, anomaly: string) {
  const ruleset: Record<string, string> = {
    "jaywalking": "Issue warning via PA system, adjust pedestrian signal.",
    "triple-riding": "Log license plate, issue automated challan.",
    "sand-visibility-drop": "Reduce speed limits on VMS, increase following distance.",
    "roadside-vendor-obstruction": "Alert local authorities for clearance.",
    "accident": "Dispatch emergency unit, activate disaster response mode.",
    "stoppage": "Investigate cause, reroute traffic if necessary.",
    "wrong-way": "Trigger wrong-way alarms, alert nearby vehicles."
  };
  return ruleset[anomaly] || "Monitor situation and adjust signals.";
}

// Multi-Camera Fusion Engine
function multiCameraFusionEngine(junctionId: string) {
  // Simulates fusing data from 2-4 cameras
  const cameras = Math.floor(Math.random() * 3) + 2;
  return {
    cameras_active: cameras,
    occlusion_reduced: `${Math.floor(Math.random() * 20 + 10)}%`,
    confidence_boost: `${Math.floor(Math.random() * 15 + 5)}%`
  };
}

// Predictive Mobility Demand Engine
function mobilityDemandForecast() {
  return [
    { time_horizon: "Next 30 mins", predicted_demand: Math.floor(Math.random() * 50) + 10, reason: "School rush pattern detected" },
    { time_horizon: "Next 60 mins", predicted_demand: Math.floor(Math.random() * 40) - 10, reason: "Weather-based demand drop (Rain)" },
    { time_horizon: "Next 2 hours", predicted_demand: Math.floor(Math.random() * 80) + 20, reason: "Event-based surge (Stadium concert)" }
  ];
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/api/ws" });

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Websocket logic for real-time traffic data
  wss.on("connection", (ws, req) => {
    console.log("Client connected");
    
    // Extract query params (mock implementation)
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    let country = url.searchParams.get("country") || "India";
    let mode = url.searchParams.get("mode") || "LIVE";

    // Send mock traffic data every 2 seconds
    const interval = setInterval(() => {
      const junctions = ["J12", "J13", "J14", "J15", "J16"];
      const directions = ["North-South", "East-West"];
      const weather = ["high", "medium", "low"];
      const anomalies = globalAnomalyProfiles[country] || globalAnomalyProfiles["India"];

      const trafficData = junctions.map((j) => {
        const fusionData = multiCameraFusionEngine(j);
        return {
          junction_id: j,
          timestamp: new Date().toISOString(),
          vehicles: {
            cars: Math.floor(Math.random() * 50),
            bikes: Math.floor(Math.random() * 80),
            autos: Math.floor(Math.random() * 20),
            buses: Math.floor(Math.random() * 5),
            trucks: Math.floor(Math.random() * 10),
          },
          avg_speed_kmph: Math.floor(Math.random() * 40) + 10,
          queue_length_m: Math.floor(Math.random() * 150),
          dominant_direction: directions[Math.floor(Math.random() * directions.length)],
          pedestrian_count: Math.floor(Math.random() * 30),
          anomaly: Math.random() > 0.7 ? anomalies[Math.floor(Math.random() * anomalies.length)] : "none",
          weather_visibility: weather[Math.floor(Math.random() * weather.length)],
          fusion_stats: fusionData
        };
      });

      const recommendations = junctions.map((j) => ({
        junction_id: j,
        recommended_ns_green: Math.floor(Math.random() * 40) + 20,
        recommended_ew_green: Math.floor(Math.random() * 40) + 20,
        cycle_time: Math.floor(Math.random() * 40) + 60,
        reason: "High load + predicted spillback in 4 mins",
        confidence: (Math.random() * 0.2 + 0.8).toFixed(2),
      }));

      const alerts = [];
      trafficData.forEach((data) => {
        if (data.anomaly !== "none") {
          alerts.push({
            id: Math.random().toString(36).substring(7),
            timestamp: data.timestamp,
            junction_id: data.junction_id,
            type: data.anomaly,
            severity: data.anomaly === "accident" || data.anomaly === "sand-visibility-drop" ? "critical" : "warning",
            recommended_action: TrafficComplianceEngine(country, data.anomaly),
          });
        }
      });

      const mobilityForecasts = mobilityDemandForecast();

      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "TRAFFIC_UPDATE",
            data: { trafficData, recommendations, alerts, mobilityForecasts },
          })
        );
      }
    }, 2000);

    ws.on("close", () => {
      clearInterval(interval);
      console.log("Client disconnected");
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
