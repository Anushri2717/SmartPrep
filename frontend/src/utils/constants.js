export const CONFIDENCE_WEIGHTS = {
  posture: 0.25,
  eyeContact: 0.15,
  emotionStability: 0.2,
  speechFluency: 0.15,
  answerQuality: 0.25,
};

export const INTERVIEW_MODES = [
  {
    id: "HR",
    title: "HR Round",
    description: "Behavioral & culture-fit questions to assess soft skills and personality.",
    icon: "Users",
    accent: "from-electric-500 to-electric-400",
  },
  {
    id: "Technical",
    title: "Technical Round",
    description: "Core CS fundamentals — OOPs, DBMS, OS, Networks, and system design.",
    icon: "Cpu",
    accent: "from-violet-500 to-violet-400",
  },
  {
    id: "DSA",
    title: "DSA Round",
    description: "Data structures & algorithms — explain approach, complexity, and trade-offs.",
    icon: "Binary",
    accent: "from-electric-500 to-violet-500",
  },
];

export const FILLER_WORDS = [
  "um", "umm", "uh", "uhh", "like", "basically", "actually",
  "literally", "you know", "so yeah", "kind of", "sort of", "i mean",
];

export const EMOTION_COLORS = {
  happy: "#34d399",
  neutral: "#5ee3ff",
  surprised: "#b07bff",
  sad: "#60a5fa",
  angry: "#f87171",
  fearful: "#fbbf24",
  disgusted: "#f97316",
};

export const SCORE_LABELS = {
  posture: "Posture",
  eyeContact: "Eye Contact",
  emotionStability: "Emotion Stability",
  speechFluency: "Speech Fluency",
  answerQuality: "Answer Quality",
};

export const scoreStatus = (score) => {
  if (score >= 70) return "good";
  if (score >= 45) return "warn";
  return "bad";
};