import express from "express";
import {
  evaluateAnswer,
  generateImprovementPlan,
} from "../controllers/aiController.js";

const router = express.Router();

router.post("/evaluate-answer", evaluateAnswer);
router.post("/improvement-plan", generateImprovementPlan);

export default router;