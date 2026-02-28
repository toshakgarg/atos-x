import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, Upload, Video, Activity, AlertTriangle, Lightbulb } from "lucide-react";
import { useTraffic } from "../context/TrafficContext";
import { analyzeTrafficVideo } from "../services/geminiService";
import toast from "react-hot-toast";

export default function VideoAnalysis() {
  const { mode, setMode, country } = useTraffic();
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [hasVideo, setHasVideo] = useState(mode === "DEMO");
  const [filename, setFilename] = useState("uploaded_video.mp4");
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (mode === "DEMO" && !hasVideo) {
      setHasVideo(true);
    }
  }, [mode, hasVideo]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setFilename(file.name);
      setMode("DEMO");
      setHasVideo(true);
      
      // Trigger AI Analysis
      setIsAnalyzing(true);
      const toastId = toast.loading("AI is analyzing video frames...");
      try {
        const result = await analyzeTrafficVideo(country, file.name);
        setAiAnalysis(result);
        toast.success("Video analysis complete!", { id: toastId });
      } catch (error) {
        toast.error("Failed to analyze video. Using fallback data.", { id: toastId });
        // Fallback data
        setAiAnalysis({
          vehicleCount: 145,
          avgSpeed: 24,
          queueLength: 85,
          anomalies: [
            { type: "Jaywalking", timestamp: "00:12", severity: "warning" },
            { type: "Wrong-Way Driving", timestamp: "00:45", severity: "critical" }
          ],
          recommendation: "Increase pedestrian crossing time by 5s to reduce jaywalking incidents."
        });
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const changeSpeed = (speed: number) => {
    setPlaybackRate(speed);
  };

  // Simulate progress
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && hasVideo) {
      interval = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return p + (1 * playbackRate);
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackRate, hasVideo]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Video className="w-6 h-6 mr-3 text-emerald-500" />
          Video Analysis Mode
        </h2>
        {hasVideo && (
          <span className="px-4 py-1.5 bg-amber-500/20 text-amber-500 border border-amber-500/50 rounded-full font-semibold uppercase text-sm animate-pulse">
            Demo Session Active
          </span>
        )}
      </div>

      {!hasVideo ? (
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-12 flex flex-col items-center justify-center text-center min-h-[500px]">
          <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mb-6 border-2 border-dashed border-gray-600">
            <Upload className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Upload Traffic Video</h3>
          <p className="text-gray-400 max-w-md mb-8">
            Upload a .mp4, .mov, or .avi file (Max 300MB) to simulate live CCTV analysis. The system will parse frames and run detection models locally.
          </p>
          <input 
            type="file" 
            id="main-video-upload" 
            className="hidden" 
            accept=".mp4,.mov,.avi"
            onChange={handleUpload}
          />
          <label 
            htmlFor="main-video-upload" 
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors cursor-pointer flex items-center"
          >
            <Upload className="w-5 h-5 mr-2" />
            Select Video File
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
              <div className="relative aspect-video bg-gray-900 flex items-center justify-center overflow-hidden">
                <img 
                  src={`https://picsum.photos/seed/demo_video/1280/720?blur=1`} 
                  alt="Video Playback" 
                  className="w-full h-full object-cover opacity-80"
                  referrerPolicy="no-referrer"
                />
                
                {/* Overlays */}
                {isPlaying && (
                  <>
                    {/* Bounding Boxes */}
                    <div className="absolute top-[30%] left-[40%] w-16 h-12 border-2 border-emerald-500 bg-emerald-500/20 rounded">
                      <span className="absolute -top-5 left-0 bg-emerald-500 text-black text-[10px] font-bold px-1 rounded">Car 98%</span>
                    </div>
                    <div className="absolute top-[45%] left-[55%] w-20 h-16 border-2 border-blue-500 bg-blue-500/20 rounded">
                      <span className="absolute -top-5 left-0 bg-blue-500 text-white text-[10px] font-bold px-1 rounded">Bus 95%</span>
                    </div>
                    <div className="absolute top-[60%] left-[30%] w-10 h-10 border-2 border-purple-500 bg-purple-500/20 rounded">
                      <span className="absolute -top-5 left-0 bg-purple-500 text-white text-[10px] font-bold px-1 rounded">Bike 88%</span>
                    </div>

                    {/* Flow Arrows */}
                    <div className="absolute top-[50%] left-[45%] text-emerald-500 animate-bounce" style={{ transform: 'rotate(-45deg)' }}>↑</div>
                    <div className="absolute top-[55%] left-[50%] text-emerald-500 animate-bounce" style={{ transform: 'rotate(-45deg)' }}>↑</div>

                    {/* Queue Detection Overlay */}
                    <div className="absolute bottom-10 left-1/4 right-1/4 h-16 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center justify-center backdrop-blur-sm">
                      <span className="text-red-500 font-bold text-sm tracking-widest uppercase">Queue Detected: {aiAnalysis?.queueLength || 85}m</span>
                    </div>
                  </>
                )}

                {/* Playback Controls Overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <div className="flex items-center space-x-4">
                    <button onClick={togglePlay} className="text-white hover:text-emerald-500 transition-colors">
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                    </button>
                    <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                    <div className="flex space-x-2">
                      {[1, 2, 4].map(rate => (
                        <button 
                          key={rate}
                          onClick={() => changeSpeed(rate)}
                          className={`px-2 py-1 text-xs font-bold rounded ${playbackRate === rate ? 'bg-emerald-500 text-black' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Session ID</p>
                <p className="font-mono text-white">demo_01</p>
              </div>
              <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Source</p>
                <p className="font-mono text-white truncate" title={filename}>{filename}</p>
              </div>
              <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Duration</p>
                <p className="font-mono text-white">240s</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-emerald-500" />
                AI Real-Time Analysis
              </h3>
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-gray-400 text-sm">Gemini AI is processing video...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                    <span className="text-gray-400">Vehicle Count</span>
                    <span className="text-white font-bold">{isPlaying ? Math.floor(progress * (aiAnalysis?.vehicleCount || 100) / 100) : 0}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                    <span className="text-gray-400">Avg Speed</span>
                    <span className="text-white font-bold">{isPlaying ? `${aiAnalysis?.avgSpeed || 24} km/h` : "--"}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-900 rounded-lg border border-gray-700">
                    <span className="text-gray-400">Queue Length</span>
                    <span className="text-red-400 font-bold">{isPlaying ? `${aiAnalysis?.queueLength || 85}m` : "--"}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-amber-500" />
                Detected Anomalies
              </h3>
              {isAnalyzing ? (
                <p className="text-gray-500 text-sm text-center py-4">Analyzing frames...</p>
              ) : isPlaying && progress > 20 && aiAnalysis?.anomalies ? (
                <div className="space-y-3">
                  {aiAnalysis.anomalies.map((anomaly: any, idx: number) => (
                    <div key={idx} className={`p-3 border rounded-lg ${anomaly.severity === 'critical' ? 'bg-red-500/10 border-red-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
                      <p className={`${anomaly.severity === 'critical' ? 'text-red-500' : 'text-amber-500'} font-bold text-sm uppercase`}>{anomaly.type}</p>
                      <p className="text-xs text-gray-400 mt-1">Timestamp: {anomaly.timestamp}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-4">Waiting for analysis...</p>
              )}
            </div>

            {!isAnalyzing && aiAnalysis?.recommendation && (
              <div className="bg-emerald-500/10 p-6 rounded-xl border border-emerald-500/30">
                <h3 className="font-semibold text-emerald-500 mb-2 flex items-center">
                  <Lightbulb className="w-5 h-5 mr-2" />
                  AI Recommendation
                </h3>
                <p className="text-sm text-white">{aiAnalysis.recommendation}</p>
              </div>
            )}
            
            <button 
              onClick={() => {
                setMode("LIVE");
                setHasVideo(false);
                setAiAnalysis(null);
              }}
              className="w-full py-3 border border-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
            >
              Exit Demo Mode
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
