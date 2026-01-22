import React from "react";

const ActionCard = ({
  mode,
  attendanceAction,
  onAttendanceActionChange,
  onSubmit,
  onAttendanceSubmit,
  loading,
  error
}) => (
  <div className="glass rounded-3xl p-6">
    <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Action</p>
    <h3 className="text-lg font-display text-white">Finalize capture</h3>
    {mode === "attendance" && (
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => onAttendanceActionChange("checkin")}
          className={`rounded-full px-4 py-2 text-xs font-semibold ${
            attendanceAction === "checkin"
              ? "bg-ocean text-white"
              : "border border-mist/30 text-mist/70"
          }`}
        >
          Check in
        </button>
        <button
          type="button"
          onClick={() => onAttendanceActionChange("checkout")}
          className={`rounded-full px-4 py-2 text-xs font-semibold ${
            attendanceAction === "checkout"
              ? "bg-sunrise text-white"
              : "border border-mist/30 text-mist/70"
          }`}
        >
          Check out
        </button>
      </div>
    )}
    <div className="mt-4 flex flex-wrap gap-3">
      {(mode === "register" || mode === "verify") && (
        <button
          onClick={onSubmit}
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          disabled={loading}
        >
          {loading ? "Processing..." : mode === "register" ? "Register" : "Verify"}
        </button>
      )}
      {mode === "attendance" && (
        <button
          onClick={onAttendanceSubmit}
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          disabled={loading}
        >
          {loading
            ? attendanceAction === "checkin"
              ? "Checking in..."
              : "Checking out..."
            : attendanceAction === "checkin"
              ? "Check in"
              : "Check out"}
        </button>
      )}
      {loading && <span className="text-sm text-mist/70">Working on it...</span>}
    </div>
    {error && (
      <div className="mt-4 rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
        {error}
      </div>
    )}
  </div>
);

export default ActionCard;
