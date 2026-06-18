import React, { createContext, useContext, useState, useCallback } from "react";

const SessionContext = createContext(null);

const initialSessionState = {
  mode: null,
  questions: [],
  answers: [],
  emotionTimeline: [],
  postureSamples: [],
  scoreBreakdown: {
    posture: 0,
    eyeContact: 0,
    emotionStability: 0,
    speechFluency: 0,
    answerQuality: 0,
  },
  confidenceScore: 0,
  durationSeconds: 0,
  improvementPlan: null,
};

export const SessionProvider = ({ children }) => {
  const [currentSession, setCurrentSession] = useState(initialSessionState);
  const [liveLiveData, setLiveLiveData] = useState({
    posture: { score: 50, shoulderAlignment: 50, headTilt: 50, slouchLevel: 50, label: "Initializing" },
    emotion: { label: "neutral", confidence: 0 },
    eyeContact: 50,
    fluency: { score: 50, fillerCount: 0, wordsPerMinute: 0 },
    confidenceScore: 50,
  });

  const resetSession = useCallback(() => {
    setCurrentSession(initialSessionState);
  }, []);

  const startSession = useCallback((mode, questions) => {
    setCurrentSession({ ...initialSessionState, mode, questions });
  }, []);

  const addAnswer = useCallback((answer) => {
    setCurrentSession((prev) => ({
      ...prev,
      answers: [...prev.answers, answer],
    }));
  }, []);

  const pushEmotionPoint = useCallback((point) => {
    setCurrentSession((prev) => ({
      ...prev,
      emotionTimeline: [...prev.emotionTimeline, point],
    }));
  }, []);

  const pushPostureSample = useCallback((sample) => {
    setCurrentSession((prev) => ({
      ...prev,
      postureSamples: [...prev.postureSamples, sample],
    }));
  }, []);

  const finalizeSession = useCallback((data) => {
    setCurrentSession((prev) => ({ ...prev, ...data }));
  }, []);

  const value = {
    currentSession,
    setCurrentSession,
    resetSession,
    startSession,
    addAnswer,
    pushEmotionPoint,
    pushPostureSample,
    finalizeSession,
    liveLiveData,
    setLiveLiveData,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};

export const useSession = () => {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
};