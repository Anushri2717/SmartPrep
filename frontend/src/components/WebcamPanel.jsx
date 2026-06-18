import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Mic, MicOff } from "lucide-react";
import LiveIndicator from "./LiveIndicator";

const WebcamPanel = ({ videoRef, active, micActive, modelsReady }) => {
  const [streamError, setStreamError] = useState(null);
  const streamRef = useRef(null);

  useEffect(() => {
    let stream;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setStreamError(null);
      } catch (err) {
        setStreamError("Camera access denied or unavailable. Please allow camera permissions.");
      }
    };

    if (active) startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [active, videoRef]);

  return (
    <div className="card relative aspect-video w-full overflow-hidden">
      {active ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full -scale-x-100 object-cover"
          />
          <div className="absolute left-3 top-3 flex gap-2">
            <LiveIndicator />
          </div>
          <div className="absolute right-3 top-3 flex gap-2">
            <div className="glass flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-300">
              <Camera size={14} className="text-electric-400" />
              On
            </div>
            <div className="glass flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-300">
              {micActive ? (
                <Mic size={14} className="text-violet-400" />
              ) : (
                <MicOff size={14} className="text-slate-500" />
              )}
              {micActive ? "Listening" : "Muted"}
            </div>
          </div>

          {!modelsReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy-950/70 backdrop-blur-sm">
              <div className="spinner-ring h-12 w-12" />
              <p className="text-sm text-slate-300">Loading AI models (PoseNet & face-api)…</p>
            </div>
          )}

          {streamError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-navy-950/80 p-6 text-center">
              <CameraOff className="text-red-400" size={32} />
              <p className="text-sm text-slate-300">{streamError}</p>
            </div>
          )}
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-slate-500">
          <CameraOff size={32} />
          <p className="text-sm">Camera is off</p>
        </div>
      )}
    </div>
  );
};

export default WebcamPanel;