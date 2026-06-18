import OpenAI from "openai";
import asyncHandler from "express-async-handler";

const getClient = () =>
  new OpenAI({ apiKey: process.env.OPENAI_API_KEY });


export const evaluateAnswer = asyncHandler(async (req, res) => {
  const { question, transcript, mode } = req.body;

  if (!transcript || transcript.trim().length < 3) {
    return res.json({
      relevance: 0,
      clarity: 0,
      depth: 0,
      feedback: "No answer was detected. Try to speak clearly into the microphone.",
    });
  }

  try {
    if (!process.env.OPENAI_API_KEY) throw new Error("No API key configured");

    const openai = getClient();
    const prompt = `You are an expert interview coach evaluating a candidate's spoken answer in a ${mode} interview.

Question: "${question}"
Candidate's Answer (transcribed from speech): "${transcript}"

Evaluate the answer on three dimensions, each scored 0-100:
- relevance: how directly the answer addresses the question
- clarity: how clear, structured, and easy to follow the answer is
- depth: how thorough, insightful, and detailed the answer is

Also provide a short, constructive feedback comment (2-3 sentences max).

Respond ONLY with valid JSON in this exact format, no markdown, no extra text:
{"relevance": <number>, "clarity": <number>, "depth": <number>, "feedback": "<string>"}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
    });

    const raw = completion.choices[0].message.content.trim();
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return res.json({
      relevance: Math.min(100, Math.max(0, Number(parsed.relevance) || 0)),
      clarity: Math.min(100, Math.max(0, Number(parsed.clarity) || 0)),
      depth: Math.min(100, Math.max(0, Number(parsed.depth) || 0)),
      feedback: parsed.feedback || "",
    });
  } catch (err) {
    console.warn("OpenAI evaluation failed, using heuristic fallback:", err.message);
    // Heuristic fallback: based on transcript length and keyword overlap with question
    const wordCount = transcript.trim().split(/\s+/).length;
    const lengthScore = Math.min(100, (wordCount / 80) * 100);

    const qWords = new Set(
      question.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 3)
    );
    const aWords = transcript.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
    const overlap = aWords.filter((w) => qWords.has(w)).length;
    const relevance = Math.min(100, 50 + overlap * 8);

    return res.json({
      relevance: Math.round(relevance),
      clarity: Math.round(Math.min(100, lengthScore * 0.9 + 10)),
      depth: Math.round(Math.min(100, lengthScore)),
      feedback:
        "Heuristic scoring used (AI evaluation unavailable). Try to give a longer, more structured answer that directly addresses the question's key terms.",
    });
  }
});


export const generateImprovementPlan = asyncHandler(async (req, res) => {
  const { mode, scoreBreakdown, confidenceScore, answers, emotionSummary } = req.body;

  try {
    if (!process.env.OPENAI_API_KEY) throw new Error("No API key configured");

    const openai = getClient();
    const prompt = `You are an expert interview coach. A candidate just completed a ${mode} mock interview.

Confidence Score: ${confidenceScore}/100
Score Breakdown:
- Posture: ${scoreBreakdown.posture}/100
- Eye Contact: ${scoreBreakdown.eyeContact}/100
- Emotion Stability: ${scoreBreakdown.emotionStability}/100
- Speech Fluency: ${scoreBreakdown.speechFluency}/100
- Answer Quality: ${scoreBreakdown.answerQuality}/100

Dominant emotions detected: ${emotionSummary}

Answer summaries:
${answers.map((a, i) => `${i + 1}. Q: ${a.questionText}\n   Quality score: ${a.answerQualityScore}/100, Fluency: ${a.fluencyScore}/100, Fillers used: ${a.fillerWordCount}`).join("\n")}

Generate a personalized improvement plan. Respond ONLY with valid JSON in this exact format, no markdown:
{"summary": "<2-3 sentence overall summary>", "strengths": ["<point1>", "<point2>"], "weaknesses": ["<point1>", "<point2>"], "actionItems": ["<actionable tip 1>", "<actionable tip 2>", "<actionable tip 3>", "<actionable tip 4>"]}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
    });

    const raw = completion.choices[0].message.content.trim();
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return res.json(parsed);
  } catch (err) {
    console.warn("OpenAI improvement plan failed, using fallback:", err.message);

    const weakest = Object.entries(scoreBreakdown).sort((a, b) => a[1] - b[1])[0];
    const strongest = Object.entries(scoreBreakdown).sort((a, b) => b[1] - a[1])[0];

    const labelMap = {
      posture: "posture and body language",
      eyeContact: "eye contact",
      emotionStability: "emotional composure",
      speechFluency: "speech fluency",
      answerQuality: "answer quality and depth",
    };

    return res.json({
      summary: `You scored ${confidenceScore}/100 overall in this ${mode} session. Your strongest area was ${labelMap[strongest[0]]}, while ${labelMap[weakest[0]]} needs the most attention.`,
      strengths: [
        `Strong performance in ${labelMap[strongest[0]]} (${strongest[1]}/100).`,
        "Consistent participation throughout the session.",
      ],
      weaknesses: [
        `${labelMap[weakest[0]]} scored lowest at ${weakest[1]}/100.`,
        "Some answers could be more structured and detailed.",
      ],
      actionItems: [
        "Practice maintaining an upright posture with shoulders relaxed and aligned.",
        "Look directly at the camera to simulate natural eye contact with the interviewer.",
        "Reduce filler words (umm, like, basically) by pausing briefly instead of filling silence.",
        "Structure answers using the STAR method (Situation, Task, Action, Result) for more depth.",
      ],
    });
  }
});