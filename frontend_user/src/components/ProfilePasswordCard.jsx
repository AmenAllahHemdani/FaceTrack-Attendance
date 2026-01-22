import React from "react";

const ProfilePasswordCard = ({
  currentPassword,
  newPassword,
  onCurrentPasswordChange,
  onNewPasswordChange,
  onSubmit,
  onCancel,
  loading,
  error
}) => (
  <div className="glass rounded-3xl p-6 space-y-4">
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Security</p>
      <h2 className="text-xl font-display text-white">Change password</h2>
      <p className="mt-2 text-sm text-mist/70">
        Keep your account protected with a fresh password.
      </p>
    </div>
    <div>
      <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Current password</label>
      <input
        type="password"
        value={currentPassword}
        onChange={(event) => onCurrentPasswordChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
        placeholder="••••••••"
      />
    </div>
    <div>
      <label className="text-xs uppercase tracking-[0.2em] text-mist/60">New password</label>
      <input
        type="password"
        value={newPassword}
        onChange={(event) => onNewPasswordChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
        placeholder="••••••••"
      />
    </div>
    {error && (
      <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
        {error}
      </div>
    )}
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={onSubmit}
        disabled={loading}
        className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Updating..." : "Update password"}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="w-full rounded-full border border-mist/30 px-6 py-3 text-sm font-semibold text-mist hover:border-mist"
      >
        Cancel
      </button>
    </div>
  </div>
);

export default ProfilePasswordCard;
