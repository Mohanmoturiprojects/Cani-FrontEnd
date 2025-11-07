import React from "react";
import MicrophoneIcon from "./MicrophoneIcon";
import VoiceChat from "./VoiceChat";

const HomePage = ({ search, setSearch, loading, error, listening, handleSearch, handleVoice }) => {
  return (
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
      </form>

      <VoiceChat />

      {error && (
        <div className="feedback">
          <p>{error}</p>
        </div>
      )}
      {loading && (
        <div className="feedback">
          <p>Loading...</p>
        </div>
      )}
    </main>
  );
};

export default HomePage;
