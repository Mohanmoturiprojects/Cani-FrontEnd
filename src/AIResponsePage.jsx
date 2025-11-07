// AIResponsePage.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const AIResponsePage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // All responses passed via state
  const { responses } = location.state || { responses: [] };

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "auto" }}>
      <h1>AI Responses</h1>
      {responses.length === 0 && <p>No responses yet.</p>}
      {responses.map((res, index) => (
        <div
          key={index}
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "12px",
            margin: "10px 0",
            backgroundColor: res.isUser ? "#f0f0f0" : "#e0f7ff",
          }}
        >
          <strong>{res.isUser ? "You:" : "AI:"}</strong>
          <p>{res.text}</p>
        </div>
      ))}
      <button onClick={() => navigate(-1)} style={{ marginTop: "20px" }}>
        Back
      </button>
    </div>
  );
};

export default AIResponsePage;
