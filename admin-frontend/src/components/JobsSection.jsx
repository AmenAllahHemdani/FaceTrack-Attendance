import React from "react";

const JobsSection = ({
  jobsSummary,
  newJob,
  error,
  onNewJobChange,
  onCreateJob,
  onDeleteJob,
  loading,
  userPlaceholder,
  onImageClick
}) => (
  <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
    <div className="glass rounded-3xl p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Job Dashboard</p>
      <h2 className="text-xl font-display text-white">Teams by role</h2>
      <p className="text-sm text-mist/70">View employees per job and manage roles.</p>
      <div className="mt-5 grid gap-4">
        {jobsSummary.length === 0 && <p className="text-mist/60">No jobs added yet.</p>}
        {jobsSummary.map((job) => (
          <div key={job.id} className="panel rounded-2xl px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white">{job.name}</p>
                <p className="text-xs text-mist/60">{job.count} employees</p>
              </div>
              <button
                onClick={() => onDeleteJob(job.id)}
                className="rounded-full border border-red-400/60 px-3 py-1 text-xs font-semibold text-red-200 hover:border-red-300"
                type="button"
                disabled={loading}
              >
                Remove
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.employees.length === 0 && (
                <span className="text-xs text-mist/60">No employees yet.</span>
              )}
              {job.employees.map((employee) => (
                <div
                  key={employee.id}
                  className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1"
                >
                  <button
                    type="button"
                    onClick={(event) =>
                      onImageClick?.(
                        {
                          src: employee.image_base64 || userPlaceholder(employee.name),
                          name: employee.name,
                          job: job.name || "No job title"
                        },
                        event
                      )
                    }
                    className="shrink-0"
                    aria-label={`Preview ${employee.name}`}
                  >
                    <img
                      src={employee.image_base64 || userPlaceholder(employee.name)}
                      alt={employee.name}
                      className="h-7 w-7 rounded-full object-cover ring-1 ring-white/20"
                    />
                  </button>
                  <span className="text-xs text-mist/80">{employee.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="glass rounded-3xl p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Add Job</p>
      <h2 className="text-xl font-display text-white">New role</h2>
      <div className="mt-4 space-y-3">
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Job name</label>
          <input
            type="text"
            value={newJob}
            onChange={(event) => onNewJobChange(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            placeholder="Cloud Engineer"
          />
        </div>
        {error && (
          <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}
        <button
          onClick={onCreateJob}
          className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          disabled={loading}
        >
          {loading ? "Saving..." : "Add job"}
        </button>
      </div>
    </div>
  </section>
);

export default JobsSection;
