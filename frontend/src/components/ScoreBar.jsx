import React from "react";
import { scoreStatus } from "../utils/constants";

const statusBg = {
  good: "bg-status-good",
  warn: "bg-status-warn",
  bad: "bg-status-bad",
};

const statusText = {
  good: "status-good",
  warn: "status-warn",
  bad: "status-bad",
};

const ScoreBar = ({ label, value = 0, icon, showShimmer = false }) => {
  const status = scoreStatus(value);

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium text-slate-300">
          {icon}
          {label}
        </span>
        <span className={`font-display font-semibold transition-colors duration-500 ${statusText[status]}`}>
          {Math.round(value)}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${statusBg[status]} ${
            showShimmer ? "shimmer-bar" : ""
          }`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
};

export default ScoreBar;