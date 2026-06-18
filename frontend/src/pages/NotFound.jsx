import React from "react";
import { Link } from "react-router-dom";
import { Compass, Home } from "lucide-react";
import PageTransition from "../components/PageTransition.jsx";

const NotFound = () => {
  return (
    <PageTransition className="page-transition flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="rounded-2xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 p-4 float-icon">
        <Compass className="text-electric-400" size={32} />
      </div>
      <h1 className="font-display text-4xl font-bold">
        4<span className="gradient-text">0</span>4
      </h1>
      <p className="max-w-md text-slate-400">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="btn-primary">
        <Home size={16} /> Back to Home
      </Link>
    </PageTransition>
  );
};

export default NotFound;