import React from "react";
import { useNavigate } from "react-router-dom";
import { Users, Cpu, Binary, ArrowRight } from "lucide-react";
import PageTransition from "../components/PageTransition.jsx";
import { INTERVIEW_MODES } from "../utils/constants";

const ICONS = { Users, Cpu, Binary };

const ModeSelection = () => {
  const navigate = useNavigate();

  return (
    <PageTransition className="page-transition px-6 py-16">
      <div className="mx-auto max-w-5xl text-center">
        <h1 className="font-display text-3xl font-bold md:text-5xl">
          Choose Your <span className="gradient-text">Interview Mode</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
          Each mode comes with a curated question bank and tailored AI evaluation criteria.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {INTERVIEW_MODES.map((mode, i) => {
            const Icon = ICONS[mode.icon];
            return (
              <button
                key={mode.id}
                onClick={() => navigate(`/interview/${mode.id}`)}
                className="card card-hover group flex flex-col items-start gap-4 p-8 text-left animate-fadeIn"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className={`rounded-2xl bg-gradient-to-br ${mode.accent} p-4 shadow-glow-sm float-icon`}>
                  <Icon className="text-navy-950" size={28} />
                </div>
                <h2 className="font-display text-2xl font-bold">{mode.title}</h2>
                <p className="text-sm text-slate-400">{mode.description}</p>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-electric-400 transition-transform group-hover:translate-x-1">
                  Start Session <ArrowRight size={16} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="card mx-auto mt-12 max-w-2xl p-6 text-left">
          <h3 className="mb-2 font-display text-lg font-semibold">Before you start:</h3>
          <ul className="space-y-1.5 text-sm text-slate-400">
            <li>• Allow camera and microphone access when prompted.</li>
            <li>• Sit in a well-lit area with your face clearly visible.</li>
            <li>• Use Chrome or Edge for best Web Speech API support.</li>
            <li>• Speak naturally — your transcript and scores update live.</li>
          </ul>
        </div>
      </div>
    </PageTransition>
  );
};

export default ModeSelection;