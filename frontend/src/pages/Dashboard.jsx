import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { TrendingUp, ArrowRight, Inbox, Calendar, Award } from "lucide-react";
import PageTransition from "../components/PageTransition.jsx";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { fetchSessions } from "../utils/api.js";
import { scoreStatus } from "../utils/constants.js";

const MODE_COLORS = {
  HR: "#5ee3ff",
  Technical: "#9b5cff",
  DSA: "#34d399",
};

const Dashboard = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchSessions();
        setSessions(data.reverse());
      } catch (err) {
        setError("Could not load session history. Is the backend running?");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading your dashboard…" subMessage="Fetching session history" />;
  }

  const chartData = sessions.map((s, i) => ({
    session: `#${i + 1}`,
    date: new Date(s.createdAt).toLocaleDateString(),
    confidence: s.confidenceScore,
    posture: s.scoreBreakdown?.posture,
    fluency: s.scoreBreakdown?.speechFluency,
    answerQuality: s.scoreBreakdown?.answerQuality,
    mode: s.mode,
  }));

  const avgConfidence = sessions.length
    ? Math.round(sessions.reduce((sum, s) => sum + s.confidenceScore, 0) / sessions.length)
    : 0;

  const bestScore = sessions.length ? Math.max(...sessions.map((s) => s.confidenceScore)) : 0;

  const trend =
    sessions.length >= 2
      ? sessions[sessions.length - 1].confidenceScore - sessions[0].confidenceScore
      : 0;

  return (
    <PageTransition className="page-transition px-4 py-10 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold md:text-4xl">
            Progress <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="mt-2 text-slate-400">Track your confidence trends across every mock interview session.</p>
        </div>

        {error && (
          <div className="card mb-6 border-amber-500/30 p-4 text-sm text-amber-300">{error}</div>
        )}

        {sessions.length === 0 ? (
          <div className="card flex flex-col items-center gap-4 p-12 text-center animate-fadeIn">
            <div className="rounded-2xl bg-gradient-to-br from-electric-500/20 to-violet-500/20 p-4 float-icon">
              <Inbox className="text-electric-400" size={32} />
            </div>
            <h2 className="font-display text-xl font-semibold">No sessions yet</h2>
            <p className="max-w-md text-sm text-slate-400">
              Complete your first mock interview to start tracking your confidence trends, posture
              improvements, and answer quality over time.
            </p>
            <Link to="/modes" className="btn-primary">
              Start Your First Session <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="card p-6 animate-fadeIn">
                <div className="mb-3 inline-flex rounded-xl bg-electric-500/15 p-3">
                  <Calendar className="text-electric-400" size={20} />
                </div>
                <p className="text-sm text-slate-400">Total Sessions</p>
                <p className="font-display text-3xl font-bold">{sessions.length}</p>
              </div>
              <div className="card p-6 animate-fadeIn" style={{ animationDelay: "80ms" }}>
                <div className="mb-3 inline-flex rounded-xl bg-violet-500/15 p-3">
                  <TrendingUp className="text-violet-400" size={20} />
                </div>
                <p className="text-sm text-slate-400">Average Confidence</p>
                <p className="font-display text-3xl font-bold">{avgConfidence}/100</p>
                {trend !== 0 && (
                  <p className={`mt-1 text-xs ${trend > 0 ? "status-good" : "status-bad"}`}>
                    {trend > 0 ? "▲" : "▼"} {Math.abs(trend)} pts since first session
                  </p>
                )}
              </div>
              <div className="card p-6 animate-fadeIn" style={{ animationDelay: "160ms" }}>
                <div className="mb-3 inline-flex rounded-xl bg-emerald-500/15 p-3">
                  <Award className="text-emerald-400" size={20} />
                </div>
                <p className="text-sm text-slate-400">Best Score</p>
                <p className="font-display text-3xl font-bold">{bestScore}/100</p>
              </div>
            </div>

            <div className="card mb-6 p-6 animate-fadeIn" style={{ animationDelay: "240ms" }}>
              <h3 className="mb-4 font-display text-lg font-semibold">Confidence Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="session" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ background: "#121a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }}
                    labelStyle={{ color: "#cbd5e1" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="confidence" name="Confidence" stroke="#5ee3ff" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="posture" name="Posture" stroke="#9b5cff" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="fluency" name="Fluency" stroke="#34d399" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="answerQuality" name="Answer Quality" stroke="#fbbf24" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="card p-6 animate-fadeIn" style={{ animationDelay: "320ms" }}>
              <h3 className="mb-4 font-display text-lg font-semibold">Session History</h3>
              <div className="space-y-3">
                {sessions
                  .slice()
                  .reverse()
                  .map((s) => {
                    const status = scoreStatus(s.confidenceScore);
                    return (
                      <Link
                        key={s._id}
                        to={`/report/${s._id}`}
                        className="flex flex-col gap-3 rounded-xl border border-white/5 bg-white/5 p-4 transition-all hover:border-electric-500/30 hover:bg-white/10 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="rounded-full px-3 py-1 text-xs font-semibold"
                            style={{ backgroundColor: `${MODE_COLORS[s.mode]}22`, color: MODE_COLORS[s.mode] }}
                          >
                            {s.mode}
                          </span>
                          <span className="text-sm text-slate-400">
                            {new Date(s.createdAt).toLocaleDateString()} •{" "}
                            {new Date(s.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-slate-400">{s.answers?.length || 0} questions</span>
                          <span className={`font-display text-lg font-bold status-${status}`}>
                            {s.confidenceScore}/100
                          </span>
                          <ArrowRight size={16} className="text-slate-500" />
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
};

export default Dashboard;