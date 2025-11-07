import React, { useState, useEffect, useRef } from "react";

const VOICE_INTERACTION_URL = "http://localhost:9988/api/openai/speechtest";

const VoiceChat = () => {
  const [isActive, setIsActive] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Initialize speech recognition once
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // stop after each input
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (e) => {
      console.error("Speech recognition error:", e.error);
      setIsActive(false);
      setIsListening(false);
    };
    recognition.onresult = async (event) => {
      const lastResult = event.results[event.results.length - 1];
      if (lastResult.isFinal) {
        const transcript = lastResult[0].transcript;
        const userMessage = { text: transcript, isUser: true };
        setMessages((prev) => [...prev, userMessage]);

        // Stop recognition temporarily
        recognition.stop();
        setIsListening(false);

        // Fetch AI reply
        const aiText = await getAIResponse(transcript);
        const aiMessage = { text: aiText, isUser: false };
        setMessages((prev) => [...prev, aiMessage]);

        // Speak AI reply
        speakText(aiText, () => {
          const followUp = "Do you want anything else?";
          const followUpMessage = { text: followUp, isUser: false };
          setMessages((prev) => [...prev, followUpMessage]);
          speakText(followUp, () => {
            // Restart listening automatically if chat is still active
            if (isActive) recognition.start();
          });
        });
      }
    };

    recognitionRef.current = recognition;

    // Cleanup
    return () => recognition.stop();
  }, [isActive]);

  // Fetch AI response
  const getAIResponse = async (userMessage) => {
    try {
      const response = await fetch(`${VOICE_INTERACTION_URL}?message=${encodeURIComponent(userMessage)}`);
      const text = await response.text();
      return text || "No response from AI.";
    } catch (err) {
      console.error("API error:", err);
      return "Error connecting to server.";
    }
  };

  // Speak text using SpeechSynthesis
  const speakText = (text, onEndCallback) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel(); // stop any previous speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.onend = () => onEndCallback?.();
    window.speechSynthesis.speak(utterance);
  };

  // Start/stop voice chat
  const toggleVoiceChat = () => {
    if (isActive) {
      recognitionRef.current?.stop();
      window.speechSynthesis.cancel();
      setIsActive(false);
      setIsListening(false);
    } else {
      setMessages([]);
      setIsActive(true);
      setTimeout(() => recognitionRef.current?.start(), 300); // small delay to prevent race
    }
  };

  // Stop everything on page unload
  useEffect(() => {
    const handleUnload = () => {
      recognitionRef.current?.stop();
      window.speechSynthesis.cancel();
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <button
        className={`voice-chat-button${isActive ? " active" : ""}`}
        type="button"
        onClick={toggleVoiceChat}
      >
        {isActive ? "End Voice Chat" : "Start Voice Chat"}
        {isListening && <span> 🎤 Listening...</span>}
      </button>

      <div style={{ marginTop: "1rem" }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              textAlign: msg.isUser ? "right" : "left",
              margin: "8px 0",
              padding: "6px 10px",
              borderRadius: "10px",
              backgroundColor: msg.isUser ? "#d1e7dd" : "#f8d7da",
              display: "inline-block",
              maxWidth: "70%",
            }}
          >
            {msg.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VoiceChat;
