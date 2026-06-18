import asyncHandler from "express-async-handler";
import Question from "../models/Question.js";

export const getQuestions = asyncHandler(async (req, res) => {
  const { mode, limit = 5 } = req.query;
  const filter = mode ? { mode } : {};
  const count = await Question.countDocuments(filter);
  const sampleSize = Math.min(Number(limit), count);

  const questions = await Question.aggregate([
    { $match: filter },
    { $sample: { size: sampleSize } },
  ]);

  res.json(questions);
});