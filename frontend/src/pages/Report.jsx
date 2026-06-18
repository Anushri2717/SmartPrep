import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import {
  Activity,
  Eye,
  Smile,
  Mic,
  Brain,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import PageTransition from "../components/PageTransition.jsx";
import ConfidenceGauge from "../components/ConfidenceGauge.jsx";
import ScoreBar from "../components/ScoreBar.jsx";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { useSession } from "../context/SessionContext.jsx";
import { fetchSessionById } from "../utils/api.js";
import { SCORE_LABELS, EMOTION_COLORS } from "../utils/constants.js";

const SCORE_ICONS = {
  posture: Activity,
  eyeContact: Eye,
  emotionStability: Smile,
  speechFluency: Mic,
  answerQuality: Brain,
};

const Report = () => {
  const { sessionId } = useParams();
  const { currentSession } = useSession();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (sessionId === "local") {
        setSession(currentSession);
        setLoading(false);
        return;
      }
      try {
        const data = await fetchSessionById(sessionId);
        setSession(data);
      } catch (err) {
        setSession(currentSession);
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (loading) {
    return <LoadingScreen message="Generating your report…" subMessage="Crunching your session data" />;
  }

  if (!session || !session.confidenceScore) {
    return (
      <PageTransition className="page-transition flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <AlertTriangle className="text-amber-400" size={40} />
        <h2 className="font-display text-2xl font-semibold">No report data found</h2>
        <p className="max-w-md text-slate-400">
          We couldn't find data for this session. Start a new interview to generate a report.
        </p>
        <Link to="/modes" className="btn-primary">
          Start New Interview <ArrowRight size={16} />
        </Link>
      </PageTransition>
    );
  }

  const { mode, scoreBreakdown, confidenceScore, emotionTimeline, postureSamples, answers, improvementPlan, durationSeconds } = session;

  const emotionChartData = (emotionTimeline || []).map((p) => ({
    time: `${p.timestamp}s`,
    timestamp: p.timestamp,
    confidence: p.confidence,
    emotion: p.emotion,
  }));

  const postureChartData = (postureSamples || []).map((p) => ({
    time: `${p.timestamp}s`,
    score: p.score,
    shoulderAlignment: p.shoulderAlignment,
    headTilt: p.headTilt,
  }));

  const emotionCounts = {};
  (emotionTimeline || []).forEach((p) => {
    emotionCounts[p.emotion] = (emotionCounts[p.emotion] || 0) + 1;
  });
  const emotionDistribution = Object.entries(emotionCounts).map(([emotion, count]) => ({
    emotion,
    count,
  }));

  return (
    <PageTransition className="page-transition px-4 py-10 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 text-center">
          <span className="rounded-full border border-electric-500/30 bg-electric-500/10 px-3 py-1 text-xs font-semibold text-electric-300">
            {mode} Interview Report
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">
            Your <span className="gradient-text">Performance Report</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Session duration: {Math.floor((durationSeconds || 0) / 60)}m {(durationSeconds || 0) % 60}s • {answers?.length || 0} questions answered
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="card flex flex-col items-center justify-center gap-3 p-8 animate-fadeIn">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-slate-400">
              Overall Confidence Score
            </h3>
            <ConfidenceGauge score={confidenceScore} label="Confidence" size={200} />
            <p className="text-center text-sm text-slate-400">
              {confidenceScore >= 70
                ? "Excellent! You presented confidently across most metrics."
                : confidenceScore >= 45
                ? "Good effort — there's clear room to grow in a few areas."
                : "Keep practicing — focus on the action items below to improve fast."}
            </p>
          </div>

          <div className="card space-y-5 p-6 lg:col-span-2 animate-fadeIn" style={{ animationDelay: "100ms" }}>
            <h3 className="font-display text-lg font-semibold">Score Breakdown</h3>
            {Object.entries(scoreBreakdown || {}).map(([key, value]) => {
              const Icon = SCORE_ICONS[key];
              return (
                <ScoreBar key={key} label={SCORE_LABELS[key]} value={value} icon={<Icon size={14} />} showShimmer />
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card p-6 animate-fadeIn" style={{ animationDelay: "150ms" }}>
            <h3 className="mb-4 font-display text-lg font-semibold">Emotion Timeline</h3>
            {emotionChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={emotionChartData}>
                  <defs>
                    <linearGradient id="emotionGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9b5cff" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#9b5cff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ background: "#121a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }}
                    labelStyle={{ color: "#cbd5e1" }}
                    formatter={(value, name, props) => [`${value}% confidence`, props.payload.emotion]}
                  />
                  <Area type="monotone" dataKey="confidence" stroke="#9b5cff" fill="url(#emotionGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-12 text-center text-sm text-slate-500">No emotion data recorded.</p>
            )}

            {emotionDistribution.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {emotionDistribution.map(({ emotion, count }) => (
                  <span
                    key={emotion}
                    className="rounded-full px-3 py-1 text-xs font-medium capitalize"
                    style={{
                      backgroundColor: `${EMOTION_COLORS[emotion] || "#5ee3ff"}22`,
                      color: EMOTION_COLORS[emotion] || "#5ee3ff",
                    }}
                  >
                    {emotion}: {count}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6 animate-fadeIn" style={{ animationDelay: "200ms" }}>
            <h3 className="mb-4 font-display text-lg font-semibold">Posture Heatmap (Score over Time)</h3>
            {postureChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={postureChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ background: "#121a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }}
                    labelStyle={{ color: "#cbd5e1" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="score" name="Posture Score" fill="#5ee3ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-12 text-center text-sm text-slate-500">No posture data recorded.</p>
            )}
          </div>
        </div>

        <div className="mt-6 card p-6 animate-fadeIn" style={{ animationDelay: "250ms" }}>
          <h3 className="mb-4 font-display text-lg font-semibold">Answer-by-Answer Feedback</h3>
          <div className="space-y-4">
            {(answers || []).map((a, i) => (
              <div key={i} className="rounded-xl border border-white/5 bg-white/5 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet-400">Question {i + 1}</p>
                <p className="mb-3 font-medium text-slate-200">{a.questionText}</p>
                <div className="mb-3 grid grid-cols-3 gap-3 text-center text-xs">
                  <div>
                    <p className="font-display text-lg font-bold text-electric-400">{a.aiEvaluation?.relevance ?? 0}</p>
                    <p className="text-slate-500">Relevance</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-violet-400">{a.aiEvaluation?.clarity ?? 0}</p>
                    <p className="text-slate-500">Clarity</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-electric-400">{a.aiEvaluation?.depth ?? 0}</p>
                    <p className="text-slate-500">Depth</p>
                  </div>
                </div>
                {a.aiEvaluation?.feedback && (
                  <p className="text-sm text-slate-400">{a.aiEvaluation.feedback}</p>
                )}
                <p className="mt-2 text-xs text-slate-500">
                  Fluency: {a.fluencyScore}/100 • Filler words: {a.fillerWordCount}
                </p>
              </div>
            ))}
          </div>
        </div>

        {improvementPlan && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-6 animate-fadeIn" style={{ animationDelay: "300ms" }}>
              <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold">
                <Lightbulb className="text-amber-400" size={20} /> AI Improvement Plan
              </h3>
              <p className="mb-4 text-sm text-slate-400">{improvementPlan.summary}</p>

              <div className="mb-4">
                <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-400">
                  <CheckCircle2 size={16} /> Strengths
                </h4>
                <ul className="space-y-1 text-sm text-slate-400">
                  {(improvementPlan.strengths || []).map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-400">
                  <AlertTriangle size={16} /> Areas to Improve
                </h4>
                <ul className="space-y-1 text-sm text-slate-400">
                  {(improvementPlan.weaknesses || []).map((w, i) => (
                    <li key={i}>• {w}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="card p-6 animate-fadeIn" style={{ animationDelay: "350ms" }}>
              <h3 className="mb-3 font-display text-lg font-semibold">Action Items</h3>
              <ul className="space-y-3">
                {(improvementPlan.actionItems || []).map((item, i) => (
                  <li key={i} className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/5 p-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-electric-500 to-violet-500 text-xs font-bold text-navy-950">
                      {i + 1}
                    </span>
                    <span className="text-sm text-slate-300">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/modes" className="btn-primary">
            <RotateCcw size={16} /> Practice Again
          </Link>
          <Link to="/dashboard" className="btn-secondary">
            View Progress Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};

export default Report;