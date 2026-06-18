import React from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Activity,
  Smile,
  Mic,
  BarChart3,
  ArrowRight,
  ScanFace,
  Gauge,
} from "lucide-react";
import PageTransition from "../components/PageTransition.jsx";

const FEATURES = [
  {
    icon: Activity,
    title: "Posture Tracking",
    description: "TensorFlow.js PoseNet monitors shoulder alignment, head tilt, and slouching in real time.",
  },
  {
    icon: Smile,
    title: "Emotion Detection",
    description: "face-api.js reads facial expressions to gauge composure under interview pressure.",
  },
  {
    icon: Mic,
    title: "Speech Fluency",
    description: "Web Speech API transcribes your answers live, counting filler words and pacing.",
  },
  {
    icon: Sparkles,
    title: "AI Answer Scoring",
    description: "An LLM evaluates relevance, clarity, and depth of every spoken response.",
  },
  {
    icon: Gauge,
    title: "Live Confidence Score",
    description: "All signals combine into one composite score that updates as you speak.",
  },
  {
    icon: BarChart3,
    title: "Progress Dashboard",
    description: "Track your confidence trends and improvement plans across every session.",
  },
];

const Home = () => {
  return (
    <PageTransition className="page-transition">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-16 pb-24 text-center md:pt-24">
        <div className="absolute inset-0 -z-10 bg-aurora opacity-80" />
        <div className="mx-auto max-w-3xl animate-fadeIn">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-electric-300">
            <ScanFace size={14} />
            Multimodal AI Behavioral Analysis
          </div>
          <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">
            Ace Your Next Interview with{" "}
            <span className="gradient-text">Real-Time AI Feedback</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-slate-400 md:text-lg">
            SmartPrep analyzes your posture, facial emotion, and speech fluency live —
            while an AI evaluates your answers — to give you one powerful Confidence Score.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/modes" className="btn-primary text-base">
              Start Mock Interview <ArrowRight size={18} />
            </Link>
            <Link to="/dashboard" className="btn-secondary text-base">
              View Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-2 text-center font-display text-3xl font-bold md:text-4xl">
            Everything you need to <span className="gradient-text">interview with confidence</span>
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-center text-slate-400">
            A complete multimodal feedback loop — combining computer vision, speech analysis, and
            generative AI evaluation into a single live experience.
          </p>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="card card-hover p-6 animate-fadeIn"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-4 inline-flex rounded-xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 p-3">
                    <Icon className="text-electric-400" size={24} />
                  </div>
                  <h3 className="mb-2 font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="text-sm text-slate-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <div className="card glass-strong mx-auto flex max-w-4xl flex-col items-center gap-6 p-10 text-center shadow-glow md:flex-row md:justify-between md:text-left">
          <div>
            <h3 className="font-display text-2xl font-bold md:text-3xl">
              Ready to see your <span className="gradient-text">Confidence Score?</span>
            </h3>
            <p className="mt-2 text-slate-400">
              Choose HR, Technical, or DSA mode and start your first session in seconds.
            </p>
          </div>
          <Link to="/modes" className="btn-primary whitespace-nowrap text-base">
            Get Started <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
};

export default Home;