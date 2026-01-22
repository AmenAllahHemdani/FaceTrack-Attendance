import React from "react";

const UsersSection = ({
  users,
  selectedId,
  attendanceStats,
  onSelectUser,
  onOpenEditor,
  showEditor,
  selectedUser,
  editName,
  editJob,
  editStatus,
  editPassword,
  editScheduleStart,
  editScheduleEnd,
  editPenaltyPerMinute,
  editEarlyPenaltyPerMinute,
  jobs,
  settings,
  onEditName,
  onEditJob,
  onEditStatus,
  onEditPassword,
  onEditScheduleStart,
  onEditScheduleEnd,
  onEditPenaltyPerMinute,
  onEditEarlyPenaltyPerMinute,
  onEditFile,
  onUpdateUser,
  onCancelEditor,
  onResetUserAttendance,
  onDeleteUser,
  loading,
  userPlaceholder,
  onImageClick
}) => (
  <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
    <div className="glass rounded-3xl p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Registered Users</p>
      <h2 className="text-xl font-display text-white">Profiles</h2>
      <div className="mt-4 space-y-3 text-sm">
        {users.length === 0 && <p className="text-mist/60">No users registered yet.</p>}
        {users.map((user) => (
          <button
            key={user.id}
            onClick={() => onSelectUser(user)}
            className={`panel relative flex w-full items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 text-left transition hover:border-mist/40 ${
              selectedId === user.id ? "border border-lagoon/60" : "border border-transparent"
            }`}
            style={{
              backgroundImage: user.image_base64
                ? `linear-gradient(90deg, rgba(17,24,39,0.95), rgba(17,24,39,0.55)), url(${user.image_base64})`
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center"
            }}
            type="button"
          >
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
              className="relative z-10 shrink-0"
              aria-label={`Preview ${user.name}`}
            >
              <img
                src={user.image_base64 || userPlaceholder(user.name)}
                alt={user.name}
                className="h-10 w-10 rounded-full object-cover ring-1 ring-white/20"
              />
            </button>
            <div className="relative z-10">
              <p className="text-white">{user.name}</p>
              <p className="text-xs text-mist/60">{user.job || "No job title"}</p>
            </div>
            <span
              className={`relative z-10 ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
                attendanceStats[user.id]?.present_today
                  ? "bg-lagoon/20 text-lagoon"
                  : "bg-white/10 text-mist/70"
              }`}
            >
              {attendanceStats[user.id]?.present_today ? "Present" : "Absent"}
            </span>
            <span
              className={`relative z-10 ml-2 rounded-full px-3 py-1 text-xs font-semibold ${
                user.status === "inactive"
                  ? "bg-red-500/20 text-red-200"
                  : "bg-white/10 text-mist/70"
              }`}
            >
              {user.status || "active"}
            </span>
            <button
              onClick={(event) => {
                event.stopPropagation();
                onOpenEditor(user);
              }}
              className="relative z-10 ml-2 rounded-full border border-mist/30 px-3 py-1 text-xs font-semibold text-mist hover:border-mist"
              type="button"
            >
              Update
            </button>
          </button>
        ))}
      </div>
    </div>

    <div className="glass rounded-3xl p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Details</p>
      <h2 className="text-xl font-display text-white">Profile editor</h2>
      {selectedUser && showEditor ? (
        <div className="mt-4 space-y-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={(event) =>
                onImageClick?.(
                  {
                    src: selectedUser.image_base64 || userPlaceholder(selectedUser.name),
                    name: selectedUser.name,
                    job: selectedUser.job || "No job title"
                  },
                  event
                )
              }
              className="shrink-0"
              aria-label={`Preview ${selectedUser.name}`}
            >
              <img
                src={selectedUser.image_base64 || userPlaceholder(selectedUser.name)}
                alt={selectedUser.name}
                className="h-20 w-20 rounded-2xl object-cover"
              />
            </button>
            <div>
              <p className="text-white">{selectedUser.name}</p>
              <p className="text-xs text-mist/60">
                Enrolled {new Date(selectedUser.created_at).toLocaleString()}
              </p>
              <p className="text-xs text-mist/60">
                Status: {attendanceStats[selectedUser.id]?.present_today ? "Present" : "Absent"}
              </p>
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Name</label>
            <input
              type="text"
              value={editName}
              onChange={(event) => onEditName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Job title</label>
            <select
              value={editJob}
              onChange={(event) => onEditJob(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            >
              <option value="">Select a job</option>
              {jobs.map((jobOption) => (
                <option key={jobOption.id} value={jobOption.name}>
                  {jobOption.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Start time</label>
              <input
                type="time"
                value={editScheduleStart}
                onChange={(event) => onEditScheduleStart(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-mist/60">End time</label>
              <input
                type="time"
                value={editScheduleEnd}
                onChange={(event) => onEditScheduleEnd(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Penalty per minute</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={editPenaltyPerMinute}
                onChange={(event) => onEditPenaltyPerMinute(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
                placeholder={`Default ${settings.penalty_per_minute}`}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Early leave penalty</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={editEarlyPenaltyPerMinute}
                onChange={(event) => onEditEarlyPenaltyPerMinute(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
                placeholder={`Default ${settings.early_penalty_per_minute}`}
              />
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Account status</label>
            <select
              value={editStatus}
              onChange={(event) => onEditStatus(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            >
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Reset password</label>
            <input
              type="password"
              value={editPassword}
              onChange={(event) => onEditPassword(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
              placeholder="New password"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Profile image</label>
            <div className="mt-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-mist/40 px-4 py-2 text-xs font-semibold text-mist hover:border-mist">
                <span>Choose file</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => onEditFile(event.target.files && event.target.files[0])}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onUpdateUser}
              className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save changes"}
            </button>
            <button
              onClick={onCancelEditor}
              className="rounded-full border border-mist/30 px-5 py-2 text-xs font-semibold text-mist hover:border-mist"
              type="button"
            >
              Cancel
            </button>
            <button
              onClick={() => onResetUserAttendance(selectedUser.id)}
              className="rounded-full border border-red-400/60 px-5 py-2 text-xs font-semibold text-red-200 hover:border-red-300 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              disabled={loading}
            >
              Reset attendance
            </button>
            <button
              onClick={onDeleteUser}
              className="rounded-full border border-ember/70 px-5 py-2 text-xs font-semibold text-ember hover:border-ember"
              type="button"
              disabled={loading}
            >
              Remove user
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-mist/60">Select a user and click Update to edit details.</p>
      )}
    </div>
  </section>
);

export default UsersSection;
