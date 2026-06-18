import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
    questionText: String,
    transcript: String,
    fillerWordCount: Number,
    fluencyScore: Number,
    answerQualityScore: Number,
    aiEvaluation: {
      relevance: Number,
      clarity: Number,
      depth: Number,
      feedback: String,
    },
  },
  { _id: false }
);

const emotionPointSchema = new mongoose.Schema(
  {
    timestamp: Number, // seconds from session start
    emotion: String,
    confidence: Number,
  },
  { _id: false }
);

const postureSampleSchema = new mongoose.Schema(
  {
    timestamp: Number,
    shoulderAlignment: Number, // 0-100
    headTilt: Number, // 0-100 (100 = perfectly upright)
    slouchLevel: Number, // 0-100 (0 = no slouch)
    score: Number,
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    mode: { type: String, enum: ["HR", "Technical", "DSA"], required: true },
    answers: [answerSchema],
    emotionTimeline: [emotionPointSchema],
    postureSamples: [postureSampleSchema],
    scoreBreakdown: {
      posture: Number,
      eyeContact: Number,
      emotionStability: Number,
      speechFluency: Number,
      answerQuality: Number,
    },
    confidenceScore: { type: Number, required: true },
    durationSeconds: Number,
    improvementPlan: {
      summary: String,
      strengths: [String],
      weaknesses: [String],
      actionItems: [String],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Session", sessionSchema);