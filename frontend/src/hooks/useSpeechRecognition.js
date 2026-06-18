import { useEffect, useRef, useState, useCallback } from "react";
import { FILLER_WORDS } from "../utils/constants";

/**
 * Uses the Web Speech API (webkitSpeechRecognition / SpeechRecognition) for
 * continuous live transcription, filler-word counting, and a fluency score
 * based on filler ratio + words-per-minute + pause patterns.
 */
export const useSpeechRecognition = (enabled) => {
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [fillerCount, setFillerCount] = useState(0);
  const [wordsPerMinute, setWordsPerMinute] = useState(0);
  const [fluencyScore, setFluencyScore] = useState(100);
  const [isSupported, setIsSupported] = useState(true);
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef(null);
  const startTimeRef = useRef(null);
  const finalTranscriptRef = useRef("");

  const countFillers = (text) => {
    const lower = ` ${text.toLowerCase()} `;
    let count = 0;
    FILLER_WORDS.forEach((filler) => {
      const regex = new RegExp(`\\b${filler.replace(/\s+/g, "\\s+")}\\b`, "g");
      const matches = lower.match(regex);
      if (matches) count += matches.length;
    });
    return count;
  };

  const computeFluency = useCallback((text, fillers) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    if (wordCount === 0) return { score: 100, wpm: 0 };

    const elapsedMinutes = startTimeRef.current
      ? Math.max((Date.now() - startTimeRef.current) / 60000, 1 / 60)
      : 1 / 60;
    const wpm = Math.round(wordCount / elapsedMinutes);

    const fillerRatio = fillers / wordCount;
    let score = 100 - fillerRatio * 200; // each filler word penalizes ~2x its share

    // Penalize speaking far too fast (>180wpm) or too slow (<70wpm)
    if (wpm > 180) score -= (wpm - 180) * 0.3;
    if (wpm < 70 && wordCount > 5) score -= (70 - wpm) * 0.3;

    score = Math.max(0, Math.min(100, score));
    return { score: Math.round(score), wpm };
  }, []);

  const reset = useCallback(() => {
    finalTranscriptRef.current = "";
    setTranscript("");
    setInterimTranscript("");
    setFillerCount(0);
    setWordsPerMinute(0);
    setFluencyScore(100);
    startTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interim = "";
      let final = finalTranscriptRef.current;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + " ";
        } else {
          interim += result[0].transcript;
        }
      }

      finalTranscriptRef.current = final;
      setTranscript(final);
      setInterimTranscript(interim);

      const combined = final + interim;
      const fillers = countFillers(combined);
      setFillerCount(fillers);

      const { score, wpm } = computeFluency(combined, fillers);
      setFluencyScore(score);
      setWordsPerMinute(wpm);
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech") return;
      console.warn("SpeechRecognition error:", event.error);
    };

    recognition.onend = () => {
      if (enabled) {
        try {
          recognition.start();
        } catch (e) {
          /* already started */
        }
      } else {
        setListening(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (e) {}
    };
  }, [enabled, computeFluency]);

  useEffect(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (enabled) {
      reset();
      try {
        recognition.start();
        setListening(true);
      } catch (e) {
        /* already started */
      }
    } else {
      try {
        recognition.stop();
      } catch (e) {}
      setListening(false);
    }
  }, [enabled, reset]);

  return {
    transcript,
    interimTranscript,
    fillerCount,
    wordsPerMinute,
    fluencyScore,
    isSupported,
    listening,
    reset,
  };
};