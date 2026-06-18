import asyncHandler from "express-async-handler";
import Session from "../models/Session.js";

export const createSession = asyncHandler(async (req, res) => {
  const session = await Session.create(req.body);
  res.status(201).json(session);
});

export const getSessions = asyncHandler(async (req, res) => {
  const { userId } = req.query;
  const filter = userId ? { user: userId } : {};
  const sessions = await Session.find(filter).sort({ createdAt: -1 });
  res.json(sessions);
});

export const getSessionById = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }
  res.json(session);
});