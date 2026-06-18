import React from "react";

const LiveIndicator = ({ label = "LIVE" }) => (
  <div className="glass flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide text-red-300">
    <span className="live-dot" />
    {label}
  </div>
);

export default LiveIndicator;