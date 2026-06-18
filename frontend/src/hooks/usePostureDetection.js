import { useEffect, useRef, useState, useCallback } from "react";
import * as tf from "@tensorflow/tfjs";
import * as posenet from "@tensorflow-models/posenet";

/**
 * Analyzes a video element's pose stream to derive posture metrics:
 * - shoulderAlignment: how level the shoulders are (100 = perfectly level)
 * - headTilt: how upright the head/neck is (100 = perfectly upright)
 * - slouchLevel: inverse of overall posture quality (0 = no slouch, 100 = heavy slouch)
 * - score: composite posture score 0-100
 */
export const usePostureDetection = (videoRef, enabled) => {
  const [posture, setPosture] = useState({
    score: 50,
    shoulderAlignment: 50,
    headTilt: 50,
    slouchLevel: 50,
    label: "Initializing",
  });
  const [modelReady, setModelReady] = useState(false);
  const netRef = useRef(null);
  const rafRef = useRef(null);
  const runningRef = useRef(false);

  // History buffer for smoothing
  const historyRef = useRef([]);

  useEffect(() => {
    let cancelled = false;
    const loadModel = async () => {
      try {
        await tf.ready();
        const net = await posenet.load({
          architecture: "MobileNetV1",
          outputStride: 16,
          inputResolution: { width: 320, height: 240 },
          multiplier: 0.75,
        });
        if (!cancelled) {
          netRef.current = net;
          setModelReady(true);
        }
      } catch (err) {
        console.error("PoseNet load error:", err);
      }
    };
    loadModel();
    return () => {
      cancelled = true;
    };
  }, []);

  const computePosture = (keypoints) => {
    const getKp = (name) => keypoints.find((k) => k.part === name);

    const leftShoulder = getKp("leftShoulder");
    const rightShoulder = getKp("rightShoulder");
    const nose = getKp("nose");
    const leftEar = getKp("leftEar");
    const rightEar = getKp("rightEar");

    let shoulderAlignment = 50;
    let headTilt = 50;
    let slouchLevel = 50;

    if (leftShoulder && rightShoulder && leftShoulder.score > 0.3 && rightShoulder.score > 0.3) {
      const dy = Math.abs(leftShoulder.position.y - rightShoulder.position.y);
      const dx = Math.abs(leftShoulder.position.x - rightShoulder.position.x) || 1;
      // ratio close to 0 = level shoulders
      const ratio = dy / dx;
      shoulderAlignment = Math.max(0, Math.min(100, 100 - ratio * 250));

      // slouch: shoulders moving toward center / shrinking width relative to typical
      const shoulderWidth = dx;
      slouchLevel = 50; // baseline, refined with history below
      historyRef.current.push(shoulderWidth);
      if (historyRef.current.length > 60) historyRef.current.shift();
      const maxWidth = Math.max(...historyRef.current);
      if (maxWidth > 0) {
        const widthRatio = shoulderWidth / maxWidth;
        slouchLevel = Math.max(0, Math.min(100, (1 - widthRatio) * 200));
      }
    }

    if (nose && leftEar && rightEar && nose.score > 0.3) {
      const earMidY = (leftEar.position.y + rightEar.position.y) / 2;
      const earMidX = (leftEar.position.x + rightEar.position.x) / 2;
      const dx = Math.abs(nose.position.x - earMidX);
      const dy = Math.abs(nose.position.y - earMidY) || 1;
      const tiltRatio = dx / dy;
      headTilt = Math.max(0, Math.min(100, 100 - tiltRatio * 150));
    }

    const score = Math.round(
      shoulderAlignment * 0.4 + headTilt * 0.35 + (100 - slouchLevel) * 0.25
    );

    let label = "Good posture";
    if (score < 45) label = "Slouching detected";
    else if (score < 70) label = "Adjust your posture";

    return {
      score: Math.max(0, Math.min(100, score)),
      shoulderAlignment: Math.round(shoulderAlignment),
      headTilt: Math.round(headTilt),
      slouchLevel: Math.round(slouchLevel),
      label,
    };
  };

  const detectFrame = useCallback(async () => {
    if (!runningRef.current) return;
    const video = videoRef.current;
    const net = netRef.current;

    if (video && net && video.readyState === 4) {
      try {
        const pose = await net.estimateSinglePose(video, {
          flipHorizontal: true,
        });
        const result = computePosture(pose.keypoints);
        setPosture(result);
      } catch (err) {
        // ignore transient errors
      }
    }

    rafRef.current = requestAnimationFrame(() => {
      setTimeout(detectFrame, 200); // ~5 fps for pose detection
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

  return { posture, modelReady };
};