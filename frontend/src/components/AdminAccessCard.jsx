import React from "react";

const AdminAccessCard = ({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  loading,
  error,
  ready
}) => (
  <div className="glass rounded-3xl p-6">
    <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Admin Portal</p>
    <h3 className="text-lg font-display text-white">User directory moved</h3>
    <p className="text-sm text-mist/70">
      The registered user list is now available in the admin app to keep data protected.
    </p>
    <div className="mt-4 space-y-3">
      <div>
        <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Admin username</label>
        <input
          type="text"
          value={username}
          onChange={(event) => onUsernameChange(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-xs text-white"
          placeholder="admin"
        />
      </div>
      <div>
        <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Admin password</label>
        <input
          type="password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-xs text-white"
          placeholder="••••••••"
        />
      </div>
      {error && (
        <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}
      {ready && (
        <div className="rounded-2xl border border-ocean/40 bg-ocean/10 px-4 py-3 text-xs text-ocean">
          Admin access granted. Opening dashboard...
        </div>
      )}
      <button
        onClick={onSubmit}
        className="w-full rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
        type="button"
        disabled={loading}
      >
        {loading ? "Checking..." : "Open admin dashboard"}
      </button>
    </div>
  </div>
);

export default AdminAccessCard;
