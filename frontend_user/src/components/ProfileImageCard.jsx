import React from "react";

const ProfileImageCard = ({ onSubmit, onCancel, loading, error }) => (
  <div className="glass rounded-3xl p-6 space-y-4">
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Profile</p>
      <h2 className="text-xl font-display text-white">Change profile image</h2>
      <p className="mt-2 text-sm text-mist/70">
        Update your enrolled image when lighting or appearance changes.
      </p>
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
        {loading ? "Updating..." : "Update image"}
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

export default ProfileImageCard;
