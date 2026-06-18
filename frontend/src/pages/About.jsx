import React from "react";
import { Brain, Activity, Smile, Mic, Sparkles, Gauge } from "lucide-react";
import PageTransition from "../components/PageTransition.jsx";

const STACK_ITEMS = [
  { label: "Frontend", value: "React.js (Vite) + React Router" },
  { label: "Backend", value: "Node.js + Express" },
  { label: "Database", value: "MongoDB with Mongoose" },
  { label: "Posture Detection", value: "TensorFlow.js — PoseNet" },
  { label: "Emotion Detection", value: "face-api.js" },
  { label: "Speech Analysis", value: "Web Speech API" },
  { label: "Answer Evaluation", value: "OpenAI API (LLM)" },
  { label: "Charts", value: "Recharts" },
];

const PIPELINE = [
  { icon: Activity, title: "Posture (25%)", desc: "PoseNet tracks shoulder alignment, head tilt, and slouching from your webcam feed." },
  { icon: Gauge, title: "Eye Contact (15%)", desc: "Face-centering analysis estimates how consistently you face the camera." },
  { icon: Smile, title: "Emotion Stability (20%)", desc: "face-api.js classifies your expression and maps it to a stability score." },
  { icon: Mic, title: "Speech Fluency (15%)", desc: "Live transcription tracks pace and filler words like 'umm' and 'basically'." },
  { icon: Brain, title: "Answer Quality (25%)", desc: "An LLM scores relevance, clarity, and depth of your spoken response." },
];

const About = () => {
  return (
    <PageTransition className="page-transition px-4 py-16 md:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <div className="mb-4 inline-flex rounded-2xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 p-4 float-icon">
            <Sparkles className="text-electric-400" size={28} />
          </div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">
            About <span className="gradient-text">SmartPrep</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            SmartPrep is a multimodal AI mock interview platform. It combines computer vision,
            speech analysis, and large language models to give candidates a single, live
            Confidence Score — and a personalized plan to improve it.
          </p>
        </div>

        <div className="mt-12">
          <h2 className="mb-6 text-center font-display text-2xl font-bold">How the Confidence Score is calculated</h2>
          <div className="space-y-4">
            {PIPELINE.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card flex items-start gap-4 p-5 animate-fadeIn" style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="rounded-xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 p-3">
                    <Icon className="text-electric-400" size={22} />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 card p-6">
          <h2 className="mb-4 font-display text-xl font-bold">Tech Stack</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {STACK_ITEMS.map((item) => (
              <div key={item.label} className="flex justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-sm">
                <span className="text-slate-400">{item.label}</span>
                <span className="font-medium text-slate-200">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default About;