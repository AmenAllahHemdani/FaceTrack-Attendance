import React from "react";

const ResultCard = ({ result }) => {
  if (!result) {
    return (
      <div className="glass rounded-3xl p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Result</p>
        <h3 className="text-xl font-display text-white">Waiting for a capture</h3>
        <p className="mt-3 text-sm text-mist/70">
          Capture or upload a face to see match confidence and distance metrics.
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl p-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-sunrise/80">Result</p>
          <h3 className="text-xl font-display text-white">Match Signal</h3>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            result.match ? "bg-ocean/20 text-ocean" : "bg-red-500/20 text-red-200"
          }`}
        >
          {result.match ? "Verified" : "Rejected"}
        </span>
      </div>
      <div className="mt-4 space-y-2 text-sm text-mist/80">
        <p>
          Status: <span className="text-white">{result.match ? "Match" : "No Match"}</span>
        </p>
        {result.user && (
          <p>
            User: <span className="text-white">{result.user.name}</span>
          </p>
        )}
        <p>
          Confidence: <span className="text-white">{result.confidence}%</span>
        </p>
        <p>
          Distance: <span className="text-white">{result.distance}</span>
        </p>
      </div>
    </div>
  );
};

export default ResultCard;
