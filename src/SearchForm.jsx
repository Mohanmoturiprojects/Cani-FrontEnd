import React, { useState } from "react";

const RESULTS_PER_PAGE = 5;

const SearchForm = ({ results, isVoiceModeActive }) => {
  const [currentPage, setCurrentPage] = useState(1);

  // 🎤 If voice mode is active, don't render search results
  if (isVoiceModeActive) {
    return null;
  }

  // 🧩 Handle when results is not an array
  // (Backend might return an object like { message: "According to..." })
  if (!results) {
    return (
      <p style={{ color: "#ccc", textAlign: "center" }}>
        No results found.
      </p>
    );
  }

  // If results is a string or object, display its message/text directly
  if (!Array.isArray(results)) {
    const message =
      typeof results === "string"
        ? results
        : results.message || JSON.stringify(results);
    return (
      <div className="results-container">
        <div className="result-item">
          <p style={{ color: "#00D7FF", textAlign: "center" }}>{message}</p>
        </div>
      </div>
    );
  }

  // 🧮 If results is an array, handle pagination
  if (results.length === 0) {
    return (
      <p style={{ color: "#ccc", textAlign: "center" }}>
        No results found.
      </p>
    );
  }

  const totalPages = Math.ceil(results.length / RESULTS_PER_PAGE);
  const startIndex = (currentPage - 1) * RESULTS_PER_PAGE;
  const currentResults = results.slice(startIndex, startIndex + RESULTS_PER_PAGE);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="results-container">
      {currentResults.map((item, index) => (
        <div key={startIndex + index} className="result-item">
          <h3>{item.title || "No Title"}</h3>
          <p>{item.description || "No description available."}</p>
        </div>
      ))}

      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "12px",
            marginTop: "12px",
          }}
        >
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            style={{ cursor: currentPage === 1 ? "not-allowed" : "pointer" }}
          >
            Prev
          </button>
          <span style={{ color: "#00D7FF" }}>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={{
              cursor: currentPage === totalPages ? "not-allowed" : "pointer",
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchForm;
