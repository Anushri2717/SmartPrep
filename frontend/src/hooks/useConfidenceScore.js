import { useMemo } from "react";
import { CONFIDENCE_WEIGHTS } from "../utils/constants";

const EMOTION_STABILITY_MAP = {
  happy: 90,
  neutral: 80,
  surprised: 60,
  sad: 40,
  fearful: 35,
  angry: 30,
  disgusted: 35,
};

/**
 * Combines posture, eye contact, emotion, fluency, and a running answer-quality
 * average into a single live composite confidence score (0-100).
 */
export const useConfidenceScore = ({
  postureScore,
  eyeContactScore,
  emotionLabel,
  fluencyScore,
  avgAnswerQuality,
}) => {
  return useMemo(() => {
    const emotionStability = EMOTION_STABILITY_MAP[emotionLabel] ?? 60;

    const breakdown = {
      posture: Math.round(postureScore ?? 50),
      eyeContact: Math.round(eyeContactScore ?? 50),
      emotionStability: Math.round(emotionStability),
      speechFluency: Math.round(fluencyScore ?? 50),
      answerQuality: Math.round(avgAnswerQuality ?? 50),
    };

    const composite = Object.entries(CONFIDENCE_WEIGHTS).reduce(
      (sum, [key, weight]) => sum + (breakdown[key] ?? 50) * weight,
      0
    );

    return {
      breakdown,
      confidenceScore: Math.round(Math.max(0, Math.min(100, composite))),
    };
  }, [postureScore, eyeContactScore, emotionLabel, fluencyScore, avgAnswerQuality]);
};