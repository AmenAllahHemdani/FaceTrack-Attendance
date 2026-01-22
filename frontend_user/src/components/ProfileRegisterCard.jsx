import React from "react";

const ProfileRegisterCard = ({
  name,
  job,
  jobs,
  jobsLoading,
  onNameChange,
  onJobChange,
  onSubmit,
  loading,
  error
}) => (
  <div className="glass rounded-3xl p-6 space-y-4">
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-mist/60">First-time setup</p>
      <h2 className="text-xl font-display text-white">Register your face profile</h2>
      <p className="mt-2 text-sm text-mist/70">
        This step is required once. Capture a clear photo to enroll your face.
      </p>
    </div>
    <div>
      <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Full name</label>
      <input
        type="text"
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
        placeholder="Your name"
      />
    </div>
    <div>
      <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Job title</label>
      <select
        value={job}
        onChange={(event) => onJobChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
        disabled={jobsLoading}
      >
        <option value="">Select a job</option>
        {jobs.map((jobOption) => (
          <option key={jobOption.id} value={jobOption.name}>
            {jobOption.name}
          </option>
        ))}
      </select>
    </div>
    {error && (
      <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
        {error}
      </div>
    )}
    <button
      type="button"
      onClick={onSubmit}
      disabled={loading}
      className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Registering..." : "Register profile"}
    </button>
  </div>
);

export default ProfileRegisterCard;
