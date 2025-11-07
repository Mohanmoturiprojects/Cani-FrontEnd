import React, { useEffect, useRef } from "react";

const ChatMessages = ({ messages }) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!messages || messages.length === 0) {
    return (
      <div className="no-messages">
        Start your conversation...
      </div>
    );
  }

  return (
    <div className="chat-messages-container">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`chat-message ${message.isUser ? "user-message" : "ai-message"}`}
        >
          <div className="message-bubble">
            <p>{message.text}</p>
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
