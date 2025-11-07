import { useState, useRef, useEffect } from "react";
import Sidebar from "./Sidebar";
import "./App.css";

import VoiceChat from "./VoiceChat";
import MicrophoneIcon from "./MicrophoneIcon";
import useVoiceRecognition from "./UseVoiceRecognition";

function App() {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([]);
  const [listening, setListening] = useState(false);
  const [typingMessage, setTypingMessage] = useState("");
  const messagesEndRef = useRef(null);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingMessage]);

  // ✅ Voice recognition hook
  const { start: startVoice } = useVoiceRecognition({
    onResult: (event) => {
      const transcript = event.results[0][0].transcript;
      setSearch(transcript);
      setError(null);
      handleVoiceSearch(transcript);
    },
    onStart: () => setListening(true),
    onEnd: () => setListening(false),
    onError: (err) => {
      setError("Voice recognition error: " + err);
      setListening(false);
    },
    continuous: false,
    interimResults: false,
  });

  // Typing animation for AI responses
  const displayTextLineByLine = (text, delay = 60) => {
    setTypingMessage("");
    const lines = text.split("\n");
    let i = 0;

    const showNext = () => {
      if (i < lines.length) {
        setTypingMessage((prev) => prev + lines[i] + "\n");
        i++;
        setTimeout(showNext, delay);
      } else {
        setMessages((prev) => [...prev, { text, isUser: false }]);
        setTypingMessage("");
      }
    };

    showNext();
  };

  // Safe fetch handler (works with JSON or plain text)
  const safeFetch = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const contentType = response.headers.get("content-type");
    let data;
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text };
    }
    return data;
  };

  // Text search handler
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) {
      setError("Please enter a search query.");
      return;
    }

    const userMsg = { text: search, isUser: true };
    setMessages((prev) => [...prev, userMsg]);
    setSearch("");
    setLoading(true);
    setError(null);

    try {
      const data = await safeFetch(
        `http://localhost:9988/api/openai/test?q=${encodeURIComponent(userMsg.text)}`
      );
      const aiReply = data.message || data.reply || "No response from AI.";
      displayTextLineByLine(aiReply, 70);
    } catch (err) {
      setError(`Failed to fetch results: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Voice search handler
  const handleVoiceSearch = async (transcript) => {
    const userMsg = { text: transcript, isUser: true };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setError(null);

    try {
      const data = await safeFetch(
        `http://localhost:9988/api/openai/voicetest?q=${encodeURIComponent(transcript)}`
      );
      const aiReply = data.message || data.reply || "No response from AI.";
      displayTextLineByLine(aiReply, 70);
    } catch (err) {
      setError(`Failed to fetch voice results: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVoice = () => startVoice();

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <h1 className="title">What CaNi do for you?</h1>

        <form className="search-form" onSubmit={handleSearch}>
          <input
            className="search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Type your query..."
          />
          <button className="search-button" type="submit" disabled={loading}>
            Search
          </button>

          <button
            className={`voice-button${listening ? " listening" : ""}`}
            type="button"
            onClick={handleVoice}
            aria-label="Voice Search"
          >
            <MicrophoneIcon />
          </button>

          <div className="inline-voice-chat">
            <VoiceChat />
          </div>
        </form>

        {/* 💬 Chat area */}
        <div className="chat-fullwidth">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`chat-message ${msg.isUser ? "user-message" : "ai-message"}`}
            >
              <div className="message-bubble">{msg.text}</div>
            </div>
          ))}

          {typingMessage && (
            <div className="chat-message ai-message">
              <div className="message-bubble typing">{typingMessage}</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {error && <div className="feedback error"><p>{error}</p></div>}
        {loading && <div className="feedback loading"><p>Loading...</p></div>}
      </main>
    </div>
  );
}

export default App;
