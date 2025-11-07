import { useRef, useEffect } from "react";

const useVoiceRecognition = ({
  onResult,
  onStart,
  onEnd,
  onError,
  continuous = false,
  interimResults = false,
  lang = "en-US",
}) => {
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = lang;

    recognition.onstart = onStart;
    recognition.onend = onEnd;
    recognition.onerror = (e) => onError?.(e.error);
    recognition.onresult = onResult;

    recognitionRef.current = recognition;

    return () => recognition.stop();
  }, [onResult, onStart, onEnd, onError, continuous, interimResults, lang]);

  const start = () => recognitionRef.current?.start();
  const stop = () => recognitionRef.current?.stop();

  return { start, stop };
};

export default useVoiceRecognition;
