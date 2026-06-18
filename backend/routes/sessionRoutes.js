import express from "express";
import {
  createSession,
  getSessions,
  getSessionById,
} from "../controllers/sessionController.js";

const router = express.Router();

router.route("/").post(createSession).get(getSessions);
router.get("/:id", getSessionById);

export default router;