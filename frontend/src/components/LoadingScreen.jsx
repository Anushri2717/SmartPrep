import React from "react";
import { Brain } from "lucide-react";

const LoadingScreen = ({ message = "Loading SmartPrep…", subMessage }) => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-6 text-center animate-fadeIn">
      <div className="relative flex items-center justify-center">
        <div className="spinner-ring h-20 w-20" />
        <Brain className="absolute text-electric-400" size={28} />
      </div>
      <div>
        <p className="font-display text-lg font-semibold text-slate-100">{message}</p>
        {subMessage && <p className="mt-1 text-sm text-slate-400">{subMessage}</p>}
      </div>
    </div>
  );
};

export default LoadingScreen;