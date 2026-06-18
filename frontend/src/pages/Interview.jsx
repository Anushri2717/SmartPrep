import React, { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Activity,
  Eye,
  Smile,
  Mic,
  Brain,
  ChevronRight,
  Square,
  AlertCircle,
} from "lucide-react";
import PageTransition from "../components/PageTransition.jsx";
import WebcamPanel from "../components/WebcamPanel.jsx";
import ConfidenceGauge from "../components/ConfidenceGauge.jsx";
import ScoreBar from "../components/ScoreBar.jsx";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { usePostureDetection } from "../hooks/usePostureDetection.js";
import { useEmotionDetection } from "../hooks/useEmotionDetection.js";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition.js";
import { useConfidenceScore } from "../hooks/useConfidenceScore.js";
import { useSession } from "../context/SessionContext.jsx";
import { fetchQuestions, evaluateAnswer, generateImprovementPlan, createSession } from "../utils/api.js";
import { SCORE_LABELS } from "../utils/constants.js";

const SESSION_START_DELAY = 3; // seconds countdown before starting

const Interview = () => {
  const { mode } = useParams();
  const navigate = useNavigate();
  const { currentSession, startSession, addAnswer, pushEmotionPoint, pushPostureSample, finalizeSession } =
    useSession();

  const videoRef = useRef(null);
  const sessionStartRef = useRef(null);
  const intervalRef = useRef(null);
  const answerQualityHistoryRef = useRef([]);

  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState("countdown"); // countdown | answering | evaluating | finished
  const [countdown, setCountdown] = useState(SESSION_START_DELAY);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [avgAnswerQuality, setAvgAnswerQuality] = useState(50);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const cameraActive = phase !== "countdown" || countdown <= 0;
  const speechEnabled = phase === "answering";

  const { posture, modelReady: poseModelReady } = usePostureDetection(videoRef, cameraActive);
  const { emotion, eyeContact, modelReady: emotionModelReady } = useEmotionDetection(videoRef, cameraActive);
  const {
    transcript,
    interimTranscript,
    fillerCount,
    wordsPerMinute,
    fluencyScore,
    isSupported: speechSupported,
    reset: resetSpeech,
  } = useSpeechRecognition(speechEnabled);

  const modelsReady = poseModelReady && emotionModelReady;

  const { breakdown, confidenceScore } = useConfidenceScore({
    postureScore: posture.score,
    eyeContactScore: eyeContact,
    emotionLabel: emotion.label,
    fluencyScore,
    avgAnswerQuality,
  });

  // Fetch questions on mount
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchQuestions(mode, 5);
        if (!cancelled) {
          if (!data || data.length === 0) {
            setError("No questions found. Make sure the backend is running and seeded.");
          } else {
            setQuestions(data);
            startSession(mode, data);
          }
        }
      } catch (err) {
        if (!cancelled) setError("Could not load questions. Is the backend server running on port 5000?");
      } finally {
        if (!cancelled) setLoadingQuestions(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Countdown
  useEffect(() => {
    if (loadingQuestions || error) return;
    if (phase !== "countdown") return;

    if (countdown <= 0) {
      setPhase("answering");
      sessionStartRef.current = Date.now();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, phase, loadingQuestions, error]);

  // Elapsed time + periodic sampling of emotion/posture timelines
  useEffect(() => {
    if (phase === "answering" || phase === "evaluating") {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);

        if (sessionStartRef.current) {
          const t = Math.round((Date.now() - sessionStartRef.current) / 1000);
          pushEmotionPoint({ timestamp: t, emotion: emotion.label, confidence: emotion.confidence });
          pushPostureSample({
            timestamp: t,
            shoulderAlignment: posture.shoulderAlignment,
            headTilt: posture.headTilt,
            slouchLevel: posture.slouchLevel,
            score: posture.score,
          });
        }
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [phase, emotion, posture, pushEmotionPoint, pushPostureSample]);

  const currentQuestion = questions[currentIndex];

  const finishSession = useCallback(
    async (finalAvgAnswerQuality) => {
      setSubmitting(true);
      clearInterval(intervalRef.current);

      const finalBreakdown = {
        posture: Math.round(posture.score),
        eyeContact: Math.round(eyeContact),
        emotionStability: breakdown.emotionStability,
        speechFluency: Math.round(fluencyScore),
        answerQuality: Math.round(finalAvgAnswerQuality),
      };

      const finalConfidence = Math.round(
        finalBreakdown.posture * 0.25 +
          finalBreakdown.eyeContact * 0.15 +
          finalBreakdown.emotionStability * 0.2 +
          finalBreakdown.speechFluency * 0.15 +
          finalBreakdown.answerQuality * 0.25
      );

      const emotionCounts = {};
      currentSession.emotionTimeline.forEach((p) => {
        emotionCounts[p.emotion] = (emotionCounts[p.emotion] || 0) + 1;
      });
      const dominantEmotions = Object.entries(emotionCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k]) => k)
        .join(", ");

      let plan = null;
      try {
        plan = await generateImprovementPlan({
          mode,
          scoreBreakdown: finalBreakdown,
          confidenceScore: finalConfidence,
          answers: [...currentSession.answers],
          emotionSummary: dominantEmotions || "neutral",
        });
      } catch (err) {
        console.error("Improvement plan generation failed:", err);
      }

      const sessionPayload = {
        mode,
        answers: [...currentSession.answers],
        emotionTimeline: [...currentSession.emotionTimeline],
        postureSamples: [...currentSession.postureSamples],
        scoreBreakdown: finalBreakdown,
        confidenceScore: finalConfidence,
        durationSeconds: elapsedSeconds,
        improvementPlan: plan,
      };

      finalizeSession(sessionPayload);

      try {
        const saved = await createSession(sessionPayload);
        navigate(`/report/${saved._id}`);
      } catch (err) {
        console.error("Failed to save session:", err);
        navigate(`/report/local`);
      } finally {
        setSubmitting(false);
        setPhase("finished");
      }
    },
    [posture.score, eyeContact, breakdown.emotionStability, fluencyScore, currentSession, mode, elapsedSeconds, finalizeSession, navigate]
  );

  const handleNextQuestion = useCallback(async () => {
    if (!currentQuestion) return;
    setPhase("evaluating");

    const fullTranscript = (transcript + " " + interimTranscript).trim();

    let aiEval = { relevance: 0, clarity: 0, depth: 0, feedback: "" };
    try {
      aiEval = await evaluateAnswer({
        question: currentQuestion.question,
        transcript: fullTranscript,
        mode,
      });
    } catch (err) {
      console.error("Answer evaluation failed:", err);
    }

    const answerQuality = Math.round((aiEval.relevance + aiEval.clarity + aiEval.depth) / 3);
    answerQualityHistoryRef.current.push(answerQuality);
    const newAvg =
      answerQualityHistoryRef.current.reduce((a, b) => a + b, 0) / answerQualityHistoryRef.current.length;
    setAvgAnswerQuality(newAvg);

    addAnswer({
      questionId: currentQuestion._id,
      questionText: currentQuestion.question,
      transcript: fullTranscript,
      fillerWordCount: fillerCount,
      fluencyScore,
      answerQualityScore: answerQuality,
      aiEvaluation: aiEval,
    });

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      resetSpeech();
      setPhase("answering");
    } else {
      await finishSession(newAvg);
    }
  }, [currentQuestion, transcript, interimTranscript, fillerCount, fluencyScore, currentIndex, questions, mode, addAnswer, resetSpeech, finishSession]);

  const handleEndSession = async () => {
    if (phase === "answering") {
      await handleNextQuestion();
    }
  };

  if (loadingQuestions) {
    return <LoadingScreen message="Preparing your interview…" subMessage="Loading questions for this round" />;
  }

  if (error) {
    return (
      <PageTransition className="page-transition flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <AlertCircle className="text-red-400" size={40} />
        <h2 className="font-display text-2xl font-semibold">Something went wrong</h2>
        <p className="max-w-md text-slate-400">{error}</p>
        <button onClick={() => navigate("/modes")} className="btn-secondary">
          Back to Modes
        </button>
      </PageTransition>
    );
  }

  if (phase === "countdown") {
    return (
      <PageTransition className="page-transition flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 text-center">
        <span className="rounded-full border border-electric-500/30 bg-electric-500/10 px-4 py-1.5 text-sm font-semibold text-electric-300">
          {mode} Interview
        </span>
        <h1 className="font-display text-5xl font-bold md:text-7xl">
          Starting in <span className="gradient-text">{countdown}</span>
        </h1>
        <p className="max-w-md text-slate-400">
          Get comfortable, ensure good lighting, and make sure your camera and microphone are ready.
        </p>
        {!speechSupported && (
          <div className="card flex items-center gap-2 border-amber-500/30 p-4 text-sm text-amber-300">
            <AlertCircle size={18} />
            Web Speech API isn't supported in this browser. Try Chrome or Edge for live transcription.
          </div>
        )}
      </PageTransition>
    );
  }

  return (
    <PageTransition className="page-transition px-4 py-6 md:px-6 md:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full border border-electric-500/30 bg-electric-500/10 px-3 py-1 text-xs font-semibold text-electric-300">
              {mode} Interview
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold md:text-3xl">
              Question {currentIndex + 1} of {questions.length}
            </h1>
          </div>
          <button
            onClick={handleEndSession}
            disabled={phase === "evaluating" || submitting}
            className="btn-secondary text-sm disabled:opacity-50"
          >
            <Square size={14} />
            {currentIndex + 1 === questions.length ? "Finish Session" : "Skip & Next"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Webcam + question + transcript */}
          <div className="space-y-6 lg:col-span-2">
            <WebcamPanel videoRef={videoRef} active={cameraActive} micActive={speechEnabled} modelsReady={modelsReady} />

            <div className="card p-6 animate-fadeIn">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-violet-400">
                <Brain size={14} /> {currentQuestion?.category}
              </div>
              <h2 className="font-display text-xl font-semibold md:text-2xl">{currentQuestion?.question}</h2>
            </div>

            <div className="card p-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-base font-semibold">
                  <Mic size={16} className="text-electric-400" /> Live Transcript
                </h3>
                <span className="text-xs text-slate-500">
                  {wordsPerMinute} WPM • {fillerCount} filler word{fillerCount === 1 ? "" : "s"}
                </span>
              </div>
              <div className="min-h-[80px] rounded-xl border border-white/5 bg-white/5 p-4 text-sm leading-relaxed text-slate-300">
                {transcript || interimTranscript ? (
                  <>
                    {transcript}
                    <span className="text-slate-500">{interimTranscript}</span>
                  </>
                ) : (
                  <span className="text-slate-500">
                    {phase === "evaluating" ? "Evaluating your answer…" : "Start speaking — your answer will appear here in real time."}
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNextQuestion}
                disabled={phase === "evaluating" || submitting}
                className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                {phase === "evaluating" || submitting ? (
                  <>
                    <span className="spinner-ring h-4 w-4 !border-2" /> Evaluating…
                  </>
                ) : currentIndex + 1 === questions.length ? (
                  <>
                    Finish & View Report <ChevronRight size={18} />
                  </>
                ) : (
                  <>
                    Submit Answer & Next <ChevronRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Live scores */}
          <div className="space-y-6">
            <div className="card flex flex-col items-center gap-2 p-6">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-slate-400">
                Live Confidence Score
              </h3>
              <ConfidenceGauge score={confidenceScore} label="Confidence" size={180} />
            </div>

            <div className="card space-y-5 p-6">
              <h3 className="font-display text-base font-semibold">Live Metrics</h3>

              <ScoreBar label={SCORE_LABELS.posture} value={breakdown.posture} icon={<Activity size={14} />} />
              <ScoreBar label={SCORE_LABELS.eyeContact} value={breakdown.eyeContact} icon={<Eye size={14} />} />
              <ScoreBar label={SCORE_LABELS.emotionStability} value={breakdown.emotionStability} icon={<Smile size={14} />} />
              <ScoreBar label={SCORE_LABELS.speechFluency} value={breakdown.speechFluency} icon={<Mic size={14} />} />
              <ScoreBar label={SCORE_LABELS.answerQuality} value={breakdown.answerQuality} icon={<Brain size={14} />} />
            </div>

            <div className="card space-y-3 p-6">
              <h3 className="font-display text-base font-semibold">Posture & Emotion</h3>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Posture status</span>
                <span className="font-medium text-slate-200">{posture.label}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Detected emotion</span>
                <span className="font-medium capitalize text-slate-200">
                  {emotion.label} ({emotion.confidence}%)
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Session time</span>
                <span className="font-medium text-slate-200">
                  {Math.floor(elapsedSeconds / 60)}:{String(elapsedSeconds % 60).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Interview;