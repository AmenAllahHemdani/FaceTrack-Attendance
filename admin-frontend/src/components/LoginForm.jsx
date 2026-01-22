import React, { useState } from "react";
import { fetchAuthEmailHint, requestPasswordReset, resetPassword } from "../api.js";

const landingUrl = import.meta.env.VITE_LANDING_URL || "http://localhost:5173";

const LoginForm = ({
  mode,
  username,
  password,
  email,
  role,
  workspaceCode,
  onUsernameChange,
  onPasswordChange,
  onEmailChange,
  onRoleChange,
  onWorkspaceCodeChange,
  onModeChange,
  onSubmit,
  loading,
  error,
  notice
}) => {
  const [resetOpen, setResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState("lookup");
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetMaskedEmail, setResetMaskedEmail] = useState("");
  const [resetHasEmail, setResetHasEmail] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetNotice, setResetNotice] = useState("");

  const openReset = () => {
    setResetOpen(true);
    setResetStep("lookup");
    setResetError("");
    setResetNotice("");
    setResetCode("");
    setResetPasswordValue("");
    setResetConfirm("");
    setResetIdentifier((username || "").trim());
    setResetEmail((email || "").trim());
    setResetMaskedEmail("");
    setResetHasEmail(false);
  };

  const handleLookup = async () => {
    setResetError("");
    setResetNotice("");
    const trimmedIdentifier = resetIdentifier.trim();
    if (!trimmedIdentifier) {
      setResetError("Please enter your email.");
      return;
    }
    setResetLoading(true);
    try {
      const response = await fetchAuthEmailHint({ identifier: trimmedIdentifier });
      const { has_email: hasEmail, masked_email: maskedEmail } = response.data || {};
      setResetHasEmail(Boolean(hasEmail));
      setResetMaskedEmail(maskedEmail || "");
      setResetStep(hasEmail ? "confirm" : "request");
    } catch (err) {
      setResetError(err.response?.data?.error || "Failed to look up account.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleSendCode = async (useStoredEmail) => {
    setResetError("");
    setResetNotice("");
    const trimmedIdentifier = resetIdentifier.trim();
    const trimmedEmail = resetEmail.trim();
    if (!trimmedIdentifier) {
      setResetError("Username or email is required.");
      return;
    }
    if (!useStoredEmail && !trimmedEmail) {
      setResetError("Email is required.");
      return;
    }
    setResetLoading(true);
    try {
      await requestPasswordReset(
        useStoredEmail ? { identifier: trimmedIdentifier } : { identifier: trimmedIdentifier, email: trimmedEmail }
      );
      setResetStep("verify");
      setResetNotice("Reset code sent. Check your email.");
    } catch (err) {
      setResetError(err.response?.data?.error || "Failed to send reset code.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmReset = async () => {
    setResetError("");
    setResetNotice("");
    const trimmedIdentifier = resetIdentifier.trim();
    if (!resetCode.trim() || !resetPasswordValue.trim()) {
      setResetError("Code and new password are required.");
      return;
    }
    if (resetPasswordValue !== resetConfirm) {
      setResetError("Passwords do not match.");
      return;
    }
    setResetLoading(true);
    try {
      await resetPassword({
        identifier: trimmedIdentifier,
        code: resetCode.trim(),
        new_password: resetPasswordValue
      });
      setResetStep("done");
      setResetNotice("Password updated. You can sign in now.");
    } catch (err) {
      setResetError(err.response?.data?.error || "Failed to reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="flex justify-end">
          <a
            href={landingUrl}
            className="text-xs uppercase tracking-[0.3em] text-mist/60 hover:text-mist"
          >
            Back to landing
          </a>
        </div>
        <header className="space-y-3">
          <p className="text-xs uppercase tracking-[0.35em] text-lagoon/80">Admin Console</p>
          <h1 className="text-4xl font-display text-white">
            {mode === "signup" ? "Create admin access" : "Face ID Admin Access"}
          </h1>
          <p className="text-sm text-mist/70">
            {mode === "signup"
              ? "Choose a role and create credentials for the admin console."
              : "Sign in with your admin credentials to manage enrollments."}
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
        {resetOpen ? (
          <div className="glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.2em] text-mist/60">Reset password</p>
              <button
                type="button"
                onClick={() => setResetOpen(false)}
                className="text-xs uppercase tracking-[0.2em] text-mist/60 hover:text-mist"
              >
                Back to sign in
              </button>
            </div>
            {resetStep === "lookup" && (
              <>
                <div className="rounded-2xl border border-mist/10 bg-slate/60 px-4 py-3 text-xs text-mist/70">
                  We will look up your account and show the email on file.
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Email</label>
                  <input
                    type="email"
                    value={resetIdentifier}
                    onChange={(event) => setResetIdentifier(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                    placeholder="admin@example.com"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleLookup}
                  disabled={resetLoading}
                  className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resetLoading ? "Checking..." : "Continue"}
                </button>
              </>
            )}
            {resetStep === "confirm" && (
              <>
                <div className="rounded-2xl border border-mist/10 bg-slate/60 px-4 py-3 text-xs text-mist/70">
                  We will use your email <span className="text-white">{resetMaskedEmail}</span>. Is
                  this correct?
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => handleSendCode(true)}
                    disabled={resetLoading}
                    className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resetLoading ? "Sending..." : "Yes, send code"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetStep("request")}
                    className="w-full rounded-full border border-mist/30 px-5 py-2 text-xs font-semibold text-mist hover:border-mist"
                  >
                    No, change email
                  </button>
                </div>
              </>
            )}
            {resetStep === "request" && (
              <>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Email</label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(event) => setResetEmail(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                    placeholder="admin@example.com"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSendCode(false)}
                  disabled={resetLoading}
                  className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resetLoading ? "Sending..." : "Send reset code"}
                </button>
              </>
            )}
            {(resetStep === "verify" || resetStep === "done") && (
              <>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Code</label>
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(event) => setResetCode(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                    placeholder="123456"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-mist/60">
                    New password
                  </label>
                  <input
                    type="password"
                    value={resetPasswordValue}
                    onChange={(event) => setResetPasswordValue(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-mist/60">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    value={resetConfirm}
                    onChange={(event) => setResetConfirm(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                    placeholder="••••••••"
                  />
                </div>
                {resetStep !== "done" && (
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    disabled={resetLoading}
                    className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resetLoading ? "Updating..." : "Update password"}
                  </button>
                )}
              </>
            )}
            {resetNotice && (
              <div className="rounded-2xl border border-lagoon/40 bg-lagoon/10 px-4 py-3 text-xs text-lagoon">
                {resetNotice}
              </div>
            )}
            {resetError && (
              <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                {resetError}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="glass rounded-3xl p-6 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-mist/60">
              Username or email
            </label>
            <input
              type="text"
              value={username}
              onChange={(event) => onUsernameChange(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
              placeholder="admin or admin@company.com"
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
            {mode === "signin" && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={openReset}
                  disabled={!username.trim()}
                  className={`text-xs uppercase tracking-[0.2em] ${
                    username.trim()
                      ? "text-mist/60 hover:text-mist"
                      : "text-mist/30 cursor-not-allowed"
                  }`}
                >
                  Forgot password?
                </button>
              </div>
            )}
          </div>
          {resetOpen && (
            <div className="rounded-2xl border border-mist/20 bg-slate/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.2em] text-mist/60">Reset password</p>
                <button
                  type="button"
                  onClick={() => setResetOpen(false)}
                  className="text-xs uppercase tracking-[0.2em] text-mist/60 hover:text-mist"
                >
                  Close
                </button>
              </div>
              {resetStep === "lookup" && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">
                      Username or email
                    </label>
                    <input
                      type="text"
                      value={resetIdentifier}
                      onChange={(event) => setResetIdentifier(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                      placeholder="admin or admin@company.com"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleLookup}
                    disabled={resetLoading}
                    className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resetLoading ? "Checking..." : "Continue"}
                  </button>
                </>
              )}
              {resetStep === "confirm" && (
                <>
                  <div className="rounded-2xl border border-mist/10 bg-slate/60 px-4 py-3 text-xs text-mist/70">
                    We found this email on file: <span className="text-white">{resetMaskedEmail}</span>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => handleSendCode(true)}
                      disabled={resetLoading}
                      className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {resetLoading ? "Sending..." : "Send code"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetStep("request")}
                      className="w-full rounded-full border border-mist/30 px-5 py-2 text-xs font-semibold text-mist hover:border-mist"
                    >
                      Use different email
                    </button>
                  </div>
                </>
              )}
              {resetStep === "request" && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Email</label>
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(event) => setResetEmail(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                      placeholder="admin@example.com"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendCode(false)}
                    disabled={resetLoading}
                    className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resetLoading ? "Sending..." : "Send reset code"}
                  </button>
                </>
              )}
              {(resetStep === "verify" || resetStep === "done") && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Code</label>
                    <input
                      type="text"
                      value={resetCode}
                      onChange={(event) => setResetCode(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                      placeholder="123456"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">
                      New password
                    </label>
                    <input
                      type="password"
                      value={resetPasswordValue}
                      onChange={(event) => setResetPasswordValue(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-mist/60">
                      Confirm password
                    </label>
                    <input
                      type="password"
                      value={resetConfirm}
                      onChange={(event) => setResetConfirm(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/60 px-4 py-3 text-sm text-white"
                      placeholder="••••••••"
                    />
                  </div>
                  {resetStep !== "done" && (
                    <button
                      type="button"
                      onClick={handleConfirmReset}
                      disabled={resetLoading}
                      className="w-full rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {resetLoading ? "Updating..." : "Update password"}
                    </button>
                  )}
                </>
              )}
              {resetNotice && (
                <div className="rounded-2xl border border-lagoon/40 bg-lagoon/10 px-4 py-3 text-xs text-lagoon">
                  {resetNotice}
                </div>
              )}
              {resetError && (
                <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                  {resetError}
                </div>
              )}
            </div>
          )}
          {mode === "signup" && (
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Email</label>
              <input
                type="email"
                value={email}
                onChange={(event) => onEmailChange(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
                placeholder="admin@example.com"
              />
            </div>
          )}
          {mode === "signup" && (
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Role</label>
              <select
                value={role}
                onChange={(event) => onRoleChange(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-white"
              >
                <option value="admin">admin</option>
                <option value="user">user</option>
              </select>
            </div>
          )}
          {mode === "signup" && (
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-mist/60">Workspace code</label>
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
                : "Checking..."
              : mode === "signup"
                ? "Create account"
                : "Enter admin"}
          </button>
        </form>
        )}
      </div>
    </div>
  );
};

export default LoginForm;
