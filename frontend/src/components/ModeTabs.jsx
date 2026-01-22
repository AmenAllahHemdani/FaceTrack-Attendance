import React from "react";

const ModeTabs = ({ mode, onChange }) => (
  <div className="glass rounded-2xl p-2 flex flex-col gap-2 w-full sm:w-auto">
    <button
      onClick={() => onChange("register")}
      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
        mode === "register"
          ? "bg-white text-slate"
          : "text-mist/70 hover:bg-white/10 hover:text-mist"
      }`}
      type="button"
    >
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
      <span>Register</span>
    </button>
    <button
      onClick={() => onChange("verify")}
      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
        mode === "verify"
          ? "bg-white text-slate"
          : "text-mist/70 hover:bg-white/10 hover:text-mist"
      }`}
      type="button"
    >
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
      <span>Verify</span>
    </button>
    <button
      onClick={() => onChange("attendance")}
      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
        mode === "attendance"
          ? "bg-white text-slate"
          : "text-mist/70 hover:bg-white/10 hover:text-mist"
      }`}
      type="button"
    >
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
      </svg>
      <span>Attendance</span>
    </button>
  </div>
);

export default ModeTabs;
