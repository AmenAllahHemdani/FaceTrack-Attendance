import React from "react";

const AdminHeader = ({ activeTab, onTabChange, onLogout }) => (
  <header className="flex flex-col gap-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-lagoon/80">Face ID Admin</p>
        <h1 className="text-4xl font-display text-white">Enrollment Control Room</h1>
        <p className="mt-3 max-w-xl text-sm text-mist/70">
          Review registered profiles, adjust metadata, and monitor system audit logs.
        </p>
      </div>
      <button
        onClick={onLogout}
        className="rounded-full border border-red-400/60 px-4 py-2 text-xs font-semibold text-red-200 hover:border-red-300 hover:text-red-100"
        type="button"
      >
        Logout
      </button>
    </div>
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onTabChange("dashboard")}
        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
          activeTab === "dashboard" ? "bg-white text-slate" : "border border-mist/30"
        }`}
        type="button"
      >
        Dashboard
      </button>
      <button
        onClick={() => onTabChange("users")}
        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
          activeTab === "users" ? "bg-lagoon text-white" : "border border-mist/30"
        }`}
        type="button"
      >
        Users
      </button>
      <button
        onClick={() => onTabChange("analytics")}
        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
          activeTab === "analytics" ? "bg-white text-slate" : "border border-mist/30"
        }`}
        type="button"
      >
        Analytics
      </button>
      <button
        onClick={() => onTabChange("jobs")}
        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
          activeTab === "jobs" ? "bg-white text-slate" : "border border-mist/30"
        }`}
        type="button"
      >
        Jobs
      </button>
      <button
        onClick={() => onTabChange("audit")}
        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
          activeTab === "audit" ? "bg-ember text-white" : "border border-mist/30"
        }`}
        type="button"
      >
        Audit logs
      </button>
    </div>
  </header>
);

export default AdminHeader;
