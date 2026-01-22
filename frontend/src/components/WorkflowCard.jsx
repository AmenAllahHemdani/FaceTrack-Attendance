import React from "react";

const WorkflowCard = ({
  mode,
  name,
  job,
  password,
  jobs,
  jobsLoading,
  onNameChange,
  onJobChange,
  onPasswordChange
}) => (
  <div className="glass rounded-3xl p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Workflow</p>
        <h2 className="text-xl font-display text-white">
          {mode === "register" && "Register a new face"}
          {mode === "verify" && "Verify a face"}
          {mode === "attendance" && "Attendance check-in"}
        </h2>
      </div>
      <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-mist">
        {mode === "register" && "Enrollment"}
        {mode === "verify" && "Authentication"}
        {mode === "attendance" && "Check-in"}
      </span>
    </div>
    <p className="text-sm text-mist/70">
      {mode === "register" && "Capture or upload a clear, front-facing portrait."}
      {mode === "verify" && "We will match the capture against registered profiles."}
      {mode === "attendance" &&
        "Capture a clear face to save your attendance check-in or check-out."}
    </p>

    {mode === "register" && (
      <div className="mt-4">
        <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Full name</label>
        <input
          type="text"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white focus:border-ocean/60"
          placeholder="Jordan Lee"
        />
        <label className="mt-4 block text-xs uppercase tracking-[0.2em] text-mist/60">
          Job title
        </label>
        <select
          value={job}
          onChange={(event) => onJobChange(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white focus:border-ocean/60"
        >
          <option value="">{jobsLoading ? "Loading jobs..." : "Select a job"}</option>
          {jobs.map((jobOption) => (
            <option key={jobOption.id} value={jobOption.name}>
              {jobOption.name}
            </option>
          ))}
        </select>
        <label className="mt-4 block text-xs uppercase tracking-[0.2em] text-mist/60">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white focus:border-ocean/60"
          placeholder="••••••••"
        />
      </div>
    )}
  </div>
);

export default WorkflowCard;
