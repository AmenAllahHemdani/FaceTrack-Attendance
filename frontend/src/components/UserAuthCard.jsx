import React from "react";

const UserAuthCard = ({
  mode,
  username,
  password,
  workspaceCode,
  onUsernameChange,
  onPasswordChange,
  onWorkspaceCodeChange,
  onModeChange,
  onSubmit,
  loading,
  error,
  notice
}) => (
  <div className="min-h-screen px-6 py-12">
    <div className="mx-auto max-w-xl space-y-6">
      <header className="space-y-3">
        <p className="text-xs uppercase tracking-[0.35em] text-ocean/80">Face ID Workspace</p>
        <h1 className="text-4xl font-display text-white">
          {mode === "signup" ? "Create your workspace login" : "Welcome back"}
        </h1>
        <p className="text-sm text-mist/70">
          {mode === "signup"
            ? "Enter the administration code your company shared to join the workspace."
            : "Sign in to continue with face verification and attendance."}
        </p>
      </header>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onModeChange("signin")}
          className={`rounded-full px-4 py-2 text-xs font-semibold ${
            mode === "signin"
              ? "bg-white text-slate"
              : "border border-mist/30 text-mist hover:border-mist"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => onModeChange("signup")}
          className={`rounded-full px-4 py-2 text-xs font-semibold ${
            mode === "signup"
              ? "bg-white text-slate"
              : "border border-mist/30 text-mist hover:border-mist"
          }`}
        >
          Sign up
        </button>
      </div>
      <form onSubmit={onSubmit} className="glass rounded-3xl p-6 space-y-4">
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Username</label>
          <input
            type="text"
            value={username}
            onChange={(event) => onUsernameChange(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            placeholder="jane.doe"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
            placeholder="••••••••"
          />
        </div>
        {mode === "signup" && (
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">
              Administration code
            </label>
            <input
              type="text"
              value={workspaceCode}
              onChange={(event) => onWorkspaceCodeChange(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
              placeholder="Workspace code"
            />
          </div>
        )}
        {notice && (
          <div className="rounded-2xl border border-lagoon/40 bg-lagoon/10 px-4 py-3 text-sm text-lagoon">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? mode === "signup"
              ? "Creating..."
              : "Signing in..."
            : mode === "signup"
              ? "Create account"
              : "Sign in"}
        </button>
      </form>
    </div>
  </div>
);

export default UserAuthCard;
