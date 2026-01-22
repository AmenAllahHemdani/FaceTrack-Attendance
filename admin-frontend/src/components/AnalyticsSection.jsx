import React from "react";

const AnalyticsSection = ({
  summary,
  dailySummary,
  settings,
  onSettingsChange,
  onSaveSettings,
  onResetAttendance,
  onSelectUser,
  selectedSummary,
  adjustLate,
  adjustOvertime,
  adjustEarlyLeave,
  adjustPenalty,
  onAdjustLate,
  onAdjustOvertime,
  onAdjustEarlyLeave,
  onAdjustPenalty,
  onSaveAdjustments,
  loading,
  userPlaceholder,
  onImageClick
}) => (
  <section className="space-y-6">
    <div className="glass rounded-3xl p-6 space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Late + Overtime</p>
        <h2 className="text-xl font-display text-white">Penalty overview</h2>
        {summary.totals ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="panel rounded-2xl px-4 py-4">
              <p className="text-xs text-mist/60">Total late minutes</p>
              <p className="mt-2 text-2xl font-display text-white">{summary.totals.late_minutes}</p>
            </div>
            <div className="panel rounded-2xl px-4 py-4">
              <p className="text-xs text-mist/60">Total overtime minutes</p>
              <p className="mt-2 text-2xl font-display text-white">{summary.totals.overtime_minutes}</p>
            </div>
            <div className="panel rounded-2xl px-4 py-4">
              <p className="text-xs text-mist/60">Early leave minutes</p>
              <p className="mt-2 text-2xl font-display text-white">{summary.totals.early_leave_minutes}</p>
            </div>
            <div className="panel rounded-2xl px-4 py-4">
              <p className="text-xs text-mist/60">Total penalty</p>
              <p className="mt-2 text-2xl font-display text-ember">{summary.totals.penalty_total}</p>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-mist/60">No summary available.</p>
        )}
      </div>


      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Rules</p>
        <h3 className="text-lg font-display text-white">Penalty settings</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Grace minutes</label>
            <input
              type="number"
              min="0"
              value={settings.grace_minutes}
              onChange={(event) =>
                onSettingsChange({
                  ...settings,
                  grace_minutes: Number(event.target.value)
                })
              }
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Penalty per minute</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={settings.penalty_per_minute}
              onChange={(event) =>
                onSettingsChange({
                  ...settings,
                  penalty_per_minute: Number(event.target.value)
                })
              }
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Early leave penalty</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={settings.early_penalty_per_minute}
              onChange={(event) =>
                onSettingsChange({
                  ...settings,
                  early_penalty_per_minute: Number(event.target.value)
                })
              }
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            />
          </div>
        </div>
        <button
          onClick={onSaveSettings}
          className="mt-4 rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          disabled={loading}
        >
          {loading ? "Saving..." : "Save settings"}
        </button>
        <button
          onClick={onResetAttendance}
          className="mt-3 rounded-full border border-red-400/60 px-5 py-2 text-xs font-semibold text-red-200 hover:border-red-300 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          disabled={loading}
        >
          Reset all attendance
        </button>
      </div>

      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Ranked</p>
        <h3 className="text-lg font-display text-white">Late and penalty leaders</h3>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="panel rounded-2xl px-4 py-4">
            <p className="text-xs text-mist/60">Late minutes</p>
            <div className="mt-3 space-y-3">
              {summary.users
                .slice()
                .sort((a, b) => b.total_late_minutes - a.total_late_minutes)
                .slice(0, 6)
                .map((user) => (
                  <div key={user.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-mist/70">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(event) =>
                            onImageClick?.(
                              {
                                src: user.image_base64 || userPlaceholder(user.name),
                                name: user.name,
                                job: user.job || "No job title"
                              },
                              event
                            )
                          }
                          className="shrink-0"
                          aria-label={`Preview ${user.name}`}
                        >
                          <img
                            src={user.image_base64 || userPlaceholder(user.name)}
                            alt={user.name}
                            className="h-6 w-6 rounded-full object-cover ring-1 ring-white/20"
                          />
                        </button>
                        <span className="text-white">{user.name}</span>
                      </div>
                      <span>{user.total_late_minutes}m</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-ember"
                        style={{
                          width: `${Math.min(
                            (user.total_late_minutes /
                              Math.max(...summary.users.map((item) => item.total_late_minutes || 1))) *
                              100,
                            100
                          )}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
          <div className="panel rounded-2xl px-4 py-4">
            <p className="text-xs text-mist/60">Penalty total</p>
            <div className="mt-3 space-y-3">
              {summary.users
                .slice()
                .sort((a, b) => b.total_penalty - a.total_penalty)
                .slice(0, 6)
                .map((user) => (
                  <div key={user.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-mist/70">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(event) =>
                            onImageClick?.(
                              {
                                src: user.image_base64 || userPlaceholder(user.name),
                                name: user.name,
                                job: user.job || "No job title"
                              },
                              event
                            )
                          }
                          className="shrink-0"
                          aria-label={`Preview ${user.name}`}
                        >
                          <img
                            src={user.image_base64 || userPlaceholder(user.name)}
                            alt={user.name}
                            className="h-6 w-6 rounded-full object-cover ring-1 ring-white/20"
                          />
                        </button>
                        <span className="text-white">{user.name}</span>
                      </div>
                      <span>{user.total_penalty}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-lagoon"
                        style={{
                          width: `${Math.min(
                            (user.total_penalty /
                              Math.max(...summary.users.map((item) => item.total_penalty || 1))) *
                              100,
                            100
                          )}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>


    <div className="grid gap-6 md:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Per-user totals</p>
          <div className="mt-3 space-y-3 text-sm">
            {summary.users.length === 0 && <p className="text-mist/60">No users yet.</p>}
            {summary.users.map((user) => (
              <button
                key={user.id}
                onClick={() => onSelectUser(user.id)}
                className="panel relative flex w-full items-center justify-between overflow-hidden rounded-2xl px-4 py-3 text-left hover:border-mist/40"
                style={{
                  backgroundImage: user.image_base64
                    ? `linear-gradient(90deg, rgba(17,24,39,0.95), rgba(17,24,39,0.55)), url(${user.image_base64})`
                    : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center"
                }}
                type="button"
              >
                <div className="relative z-10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onImageClick?.(
                        {
                          src: user.image_base64 || userPlaceholder(user.name),
                          name: user.name,
                          job: user.job || "No job title"
                        },
                        event
                      );
                    }}
                    className="shrink-0"
                    aria-label={`Preview ${user.name}`}
                  >
                    <img
                      src={user.image_base64 || userPlaceholder(user.name)}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover ring-1 ring-white/20"
                    />
                  </button>
                  <div>
                    <p className="text-white">{user.name}</p>
                    <p className="text-xs text-mist/60">{user.job || "No job title"}</p>
                  </div>
                </div>
                <div className="relative z-10 text-xs text-mist/60 text-right">
                  <p>Late: <span className="text-white">{user.total_late_minutes}m</span></p>
                  <p>Overtime: <span className="text-white">{user.total_overtime_minutes}m</span></p>
                  <p>Early: <span className="text-white">{user.total_early_leave_minutes}m</span></p>
                  <p>Penalty: <span className="text-ember">{user.total_penalty}</span></p>
                </div>
              </button>
            ))}
          </div>
        </div>


        <div className="glass rounded-3xl p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-mist/60">User Dashboard</p>
          <h2 className="text-xl font-display text-white">Attendance detail</h2>
          {selectedSummary ? (
            <div className="mt-4 space-y-4 text-sm">
              <div className="panel rounded-2xl px-4 py-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(event) =>
                      onImageClick?.(
                        {
                          src:
                            selectedSummary.user.image_base64 ||
                            userPlaceholder(selectedSummary.user.name),
                          name: selectedSummary.user.name,
                          job: selectedSummary.user.job || "No job title"
                        },
                        event
                      )
                    }
                    className="shrink-0"
                    aria-label={`Preview ${selectedSummary.user.name}`}
                  >
                    <img
                      src={selectedSummary.user.image_base64 || userPlaceholder(selectedSummary.user.name)}
                      alt={selectedSummary.user.name}
                      className="h-12 w-12 rounded-full object-cover ring-1 ring-white/20"
                    />
                  </button>
                  <div>
                    <p className="text-white">{selectedSummary.user.name}</p>
                    <p className="text-xs text-mist/60">{selectedSummary.user.job || "No job title"}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-mist/60">
                  Schedule: {selectedSummary.user.schedule_start} - {selectedSummary.user.schedule_end}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="panel rounded-2xl px-4 py-3">
                  <p className="text-xs text-mist/60">Late minutes</p>
                  <p className="mt-2 text-lg text-white">{selectedSummary.summary.total_late_minutes}</p>
                </div>
                <div className="panel rounded-2xl px-4 py-3">
                  <p className="text-xs text-mist/60">Overtime minutes</p>
                  <p className="mt-2 text-lg text-white">{selectedSummary.summary.total_overtime_minutes}</p>
                </div>
                <div className="panel rounded-2xl px-4 py-3">
                  <p className="text-xs text-mist/60">Early leave minutes</p>
                  <p className="mt-2 text-lg text-white">{selectedSummary.summary.total_early_leave_minutes}</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="panel rounded-2xl px-4 py-3">
                  <p className="text-xs text-mist/60">Penalty total</p>
                  <p className="mt-2 text-lg text-ember">{selectedSummary.summary.total_penalty}</p>
                </div>
              </div>
              <div className="panel rounded-2xl px-4 py-4">
                <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Adjustments</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Late minutes</label>
                    <input
                      type="number"
                      value={adjustLate}
                      onChange={(event) => onAdjustLate(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Overtime minutes</label>
                    <input
                      type="number"
                      value={adjustOvertime}
                      onChange={(event) => onAdjustOvertime(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Early leave minutes</label>
                    <input
                      type="number"
                      value={adjustEarlyLeave}
                      onChange={(event) => onAdjustEarlyLeave(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Penalty total</label>
                    <input
                      type="number"
                      step="0.1"
                      value={adjustPenalty}
                      onChange={(event) => onAdjustPenalty(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-2 text-xs text-white"
                    />
                  </div>
                </div>
                <button
                  onClick={onSaveAdjustments}
                  className="mt-4 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                  type="button"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save adjustments"}
                </button>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Last 14 days</p>
                <div className="mt-3 space-y-2 text-xs text-mist/70">
                  {selectedSummary.summary.daily.length === 0 && (
                    <p className="text-mist/60">No attendance history yet.</p>
                  )}
                  {selectedSummary.summary.daily.map((day) => (
                    <div key={day.date} className="panel rounded-2xl px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-white">{day.date}</span>
                        <span>
                          Late {day.late_minutes}m · Overtime {day.overtime_minutes}m · Early {day.early_leave_minutes}m · Penalty {day.penalty}
                        </span>
                      </div>
                      <div className="text-xs text-mist/60">
                        In: {day.checkin_at || "—"} · Out: {day.checkout_at || "—"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-mist/60">Select a user to view their dashboard.</p>
          )}
        </div>
      </div>


  </section>
);

export default AnalyticsSection;
