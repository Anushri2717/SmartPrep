import { useEffect, useRef, useState, useCallback } from "react";
import * as faceapi from "face-api.js";

const MODEL_URL = "/models"; // place face-api model weights in frontend/public/models

/**
 * Detects facial emotion + approximate eye-contact (face centering & gaze direction proxy)
 * using face-api.js TinyFaceDetector + FaceExpressionNet + FaceLandmark68Net.
 */
export const useEmotionDetection = (videoRef, enabled) => {
  const [emotion, setEmotion] = useState({ label: "neutral", confidence: 0, scores: {} });
  const [eyeContact, setEyeContact] = useState(50);
  const [modelReady, setModelReady] = useState(false);
  const rafRef = useRef(null);
  const runningRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
        if (!cancelled) setModelReady(true);
      } catch (err) {
        console.error("face-api model load error:", err);
      }
    };
    loadModels();
    return () => {
      cancelled = true;
    };
  }, []);

  const detectFrame = useCallback(async () => {
    if (!runningRef.current) return;
    const video = videoRef.current;

    if (video && video.readyState === 4) {
      try {
        const detection = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224 }))
          .withFaceLandmarks(true)
          .withFaceExpressions();

        if (detection) {
          const expressions = detection.expressions;
          const sorted = Object.entries(expressions).sort((a, b) => b[1] - a[1]);
          const [topLabel, topScore] = sorted[0];

          setEmotion({
            label: topLabel,
            confidence: Math.round(topScore * 100),
            scores: expressions,
          });

          // Eye contact proxy: how centered the face/landmarks are within the frame
          const box = detection.detection.box;
          const videoW = video.videoWidth;
          const videoH = video.videoHeight;
          const centerX = box.x + box.width / 2;
          const centerY = box.y + box.height / 2;
          const offsetX = Math.abs(centerX - videoW / 2) / (videoW / 2);
          const offsetY = Math.abs(centerY - videoH / 2) / (videoH / 2);
          const centering = Math.max(0, 1 - (offsetX * 0.7 + offsetY * 0.3));
          const eyeContactScore = Math.round(Math.max(0, Math.min(100, centering * 100)));
          setEyeContact(eyeContactScore);
        } else {
          setEyeContact((prev) => Math.max(0, prev - 5));
        }
      } catch (err) {
        // ignore transient errors
      }
    }

    rafRef.current = requestAnimationFrame(() => {
      setTimeout(detectFrame, 300); // ~3.3 fps
    });
  }, [videoRef]);

  useEffect(() => {
    if (enabled && modelReady) {
      runningRef.current = true;
      detectFrame();
    } else {
      runningRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => {
      runningRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, modelReady, detectFrame]);

  return { emotion, eyeContact, modelReady };
};