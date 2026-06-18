import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export const fetchQuestions = async (mode, limit = 5) => {
  const { data } = await api.get("/questions", { params: { mode, limit } });
  return data;
};

export const evaluateAnswer = async (payload) => {
  const { data } = await api.post("/ai/evaluate-answer", payload);
  return data;
};

export const generateImprovementPlan = async (payload) => {
  const { data } = await api.post("/ai/improvement-plan", payload);
  return data;
};

export const createSession = async (payload) => {
  const { data } = await api.post("/sessions", payload);
  return data;
};

export const fetchSessions = async (userId) => {
  const { data } = await api.get("/sessions", { params: { userId } });
  return data;
};

export const fetchSessionById = async (id) => {
  const { data } = await api.get(`/sessions/${id}`);
  return data;
};

export default api;