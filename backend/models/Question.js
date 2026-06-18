import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: ["HR", "Technical", "DSA"],
      required: true,
    },
    category: { type: String, default: "General" },
    question: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },
    idealAnswerPoints: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);