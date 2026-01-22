import React, { useEffect, useState } from "react";
import CapturePanel from "./components/CapturePanel.jsx";
import AttendanceStatus from "./components/AttendanceStatus.jsx";
import ActionCard from "./components/ActionCard.jsx";
import UserAuthCard from "./components/UserAuthCard.jsx";
import ProfileRegisterCard from "./components/ProfileRegisterCard.jsx";
import ProfileImageCard from "./components/ProfileImageCard.jsx";
import ProfileJobCard from "./components/ProfileJobCard.jsx";
import ProfilePasswordCard from "./components/ProfilePasswordCard.jsx";
import {
  attendanceCheckin,
  attendanceCheckout,
  fetchJobs,
  registerFace,
  signIn,
  signUp,
  setUserAuth,
  loadUserAuth,
  clearUserAuth,
  fetchUserProfile,
  updateProfileImage,
  updateUserProfile,
  updateUserPassword
} from "./api.js";

const App = () => {
  const [authMode, setAuthMode] = useState("signin");
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [workspaceCode, setWorkspaceCode] = useState("");
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authed, setAuthed] = useState(false);

  const [profileRegistered, setProfileRegistered] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [page, setPage] = useState("attendance");
  const [jobChange, setJobChange] = useState("");
  const [jobSaving, setJobSaving] = useState(false);
  const [passwordCurrent, setPasswordCurrent] = useState("");
  const [passwordNext, setPasswordNext] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [registerName, setRegisterName] = useState("");
  const [registerJob, setRegisterJob] = useState("");
  const [registerImageDataUrl, setRegisterImageDataUrl] = useState("");
  const [registerImageFile, setRegisterImageFile] = useState(null);
  const [registerPreviewUrl, setRegisterPreviewUrl] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);

  const [updateImageDataUrl, setUpdateImageDataUrl] = useState("");
  const [updateImageFile, setUpdateImageFile] = useState(null);
  const [updatePreviewUrl, setUpdatePreviewUrl] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);

  const [attendanceImageDataUrl, setAttendanceImageDataUrl] = useState("");
  const [attendanceImageFile, setAttendanceImageFile] = useState(null);
  const [attendancePreviewUrl, setAttendancePreviewUrl] = useState("");
  const [attendanceResult, setAttendanceResult] = useState(null);
  const [attendanceAction, setAttendanceAction] = useState("checkin");
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState("");

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);

  useEffect(() => {
    if (loadUserAuth()) {
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get("mode");
    if (modeParam === "signup" || modeParam === "signin") {
      setAuthMode(modeParam);
      params.delete("mode");
      const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
      window.history.replaceState({}, "", cleanUrl);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    const loadJobs = async () => {
      setJobsLoading(true);
      try {
        const response = await fetchJobs();
        setJobs(response.data.jobs || []);
      } catch (err) {
        setJobs([]);
      } finally {
        setJobsLoading(false);
      }
    };

    loadJobs();
  }, [authed]);

  useEffect(() => {
    if (!authed) return;
    const loadProfile = async () => {
      setProfileLoading(true);
      setProfileError("");
      try {
        const response = await fetchUserProfile();
        setProfileRegistered(Boolean(response.data.registered));
        setProfileData(response.data.profile || null);
        setJobChange(response.data.profile?.job || "");
      } catch (err) {
        setProfileError(err.response?.data?.error || "Failed to load profile.");
      } finally {
        setProfileLoading(false);
      }
    };

    loadProfile();
  }, [authed]);

  useEffect(() => {
    if (!profileRegistered) {
      setPage("register");
      return;
    }
    setPage((prev) => (prev === "register" ? "attendance" : prev));
  }, [profileRegistered]);

  useEffect(() => {
    if (registerImageDataUrl) {
      setRegisterPreviewUrl(registerImageDataUrl);
      return;
    }
    if (registerImageFile) {
      const objectUrl = URL.createObjectURL(registerImageFile);
      setRegisterPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setRegisterPreviewUrl("");
  }, [registerImageDataUrl, registerImageFile]);

  useEffect(() => {
    if (updateImageDataUrl) {
      setUpdatePreviewUrl(updateImageDataUrl);
      return;
    }
    if (updateImageFile) {
      const objectUrl = URL.createObjectURL(updateImageFile);
      setUpdatePreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setUpdatePreviewUrl("");
  }, [updateImageDataUrl, updateImageFile]);

  useEffect(() => {
    if (attendanceImageDataUrl) {
      setAttendancePreviewUrl(attendanceImageDataUrl);
      return;
    }
    if (attendanceImageFile) {
      const objectUrl = URL.createObjectURL(attendanceImageFile);
      setAttendancePreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setAttendancePreviewUrl("");
  }, [attendanceImageDataUrl, attendanceImageFile]);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthError("");
    setAuthNotice("");
    setAuthLoading(true);
    try {
      if (authMode === "signup") {
        const response = await signUp({
          username: authUsername.trim(),
          password: authPassword,
          email: authEmail.trim(),
          role: "user",
          workspace_code: workspaceCode.trim()
        });
        if (response.data.role !== "user") {
          setAuthError("This account is not a user.");
          return;
        }
        setUserAuth(authUsername.trim(), authPassword);
        setAuthed(true);
        setWorkspaceCode("");
        setAuthEmail("");
      } else {
        const response = await signIn({
          username: authUsername.trim(),
          password: authPassword
        });
        if (response.data.role !== "user") {
          setAuthError("This account is not a user.");
          return;
        }
        setUserAuth(authUsername.trim(), authPassword);
        setAuthed(true);
      }
      setAuthPassword("");
    } catch (err) {
      setAuthError(err.response?.data?.error || "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    clearUserAuth();
    setAuthed(false);
    setAuthPassword("");
  };

  const handleRegisterCapture = (dataUrl) => {
    setRegisterImageDataUrl(dataUrl);
    setRegisterImageFile(null);
  };

  const handleRegisterFileSelect = (file) => {
    setRegisterImageFile(file);
    setRegisterImageDataUrl("");
  };

  const handleUpdateCapture = (dataUrl) => {
    setUpdateImageDataUrl(dataUrl);
    setUpdateImageFile(null);
  };

  const handleUpdateFileSelect = (file) => {
    setUpdateImageFile(file);
    setUpdateImageDataUrl("");
  };

  const handleAttendanceCapture = (dataUrl) => {
    setAttendanceImageDataUrl(dataUrl);
    setAttendanceImageFile(null);
  };

  const handleAttendanceFileSelect = (file) => {
    setAttendanceImageFile(file);
    setAttendanceImageDataUrl("");
  };

  const handleRegisterProfile = async () => {
    setProfileError("");
    if (!registerImageDataUrl && !registerImageFile) {
      setProfileError("Please capture or upload an image first.");
      return;
    }
    if (!registerName.trim()) {
      setProfileError("Please enter your name.");
      return;
    }

    setRegisterLoading(true);
    try {
      let response;
      if (registerImageFile) {
        const formData = new FormData();
        formData.append("image", registerImageFile);
        formData.append("name", registerName.trim());
        formData.append("job", registerJob.trim());
        response = await registerFace(formData, true);
      } else {
        response = await registerFace({
          image_base64: registerImageDataUrl,
          name: registerName.trim(),
          job: registerJob.trim()
        });
      }
      if (response.data) {
        setProfileRegistered(true);
        setPage("attendance");
        setRegisterName("");
        setRegisterJob("");
        setRegisterImageDataUrl("");
        setRegisterImageFile(null);
        const profileResponse = await fetchUserProfile();
        setProfileData(profileResponse.data.profile || null);
      }
    } catch (err) {
      setProfileError(err.response?.data?.error || "Registration failed.");
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleUpdateProfileImage = async () => {
    setProfileError("");
    if (!updateImageDataUrl && !updateImageFile) {
      setProfileError("Please capture or upload a new image.");
      return;
    }
    setUpdateLoading(true);
    try {
      if (updateImageFile) {
        const formData = new FormData();
        formData.append("image", updateImageFile);
        await updateProfileImage(formData, true);
      } else {
        await updateProfileImage({ image_base64: updateImageDataUrl });
      }
      setUpdateImageDataUrl("");
      setUpdateImageFile(null);
      const profileResponse = await fetchUserProfile();
      setProfileData(profileResponse.data.profile || null);
    } catch (err) {
      setProfileError(err.response?.data?.error || "Update failed.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleJobSave = async () => {
    setProfileError("");
    if (!jobChange.trim()) {
      setProfileError("Please choose a job.");
      return;
    }
    setJobSaving(true);
    try {
      await updateUserProfile({ job: jobChange.trim() });
      const profileResponse = await fetchUserProfile();
      setProfileData(profileResponse.data.profile || null);
    } catch (err) {
      setProfileError(err.response?.data?.error || "Failed to update job.");
    } finally {
      setJobSaving(false);
    }
  };

  const handlePasswordSave = async () => {
    setProfileError("");
    if (!passwordCurrent || !passwordNext) {
      setProfileError("Enter your current and new password.");
      return;
    }
    setPasswordSaving(true);
    try {
      await updateUserPassword({
        current_password: passwordCurrent,
        new_password: passwordNext
      });
      setPasswordCurrent("");
      setPasswordNext("");
    } catch (err) {
      setProfileError(err.response?.data?.error || "Failed to update password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleAttendanceSubmit = async () => {
    setAttendanceError("");
    setAttendanceResult(null);
    if (!attendanceImageDataUrl && !attendanceImageFile) {
      setAttendanceError("Please capture or upload an image for attendance.");
      return;
    }

    setAttendanceLoading(true);
    try {
      let response;
      if (attendanceImageFile) {
        const formData = new FormData();
        formData.append("image", attendanceImageFile);
        response =
          attendanceAction === "checkin"
            ? await attendanceCheckin(formData, true)
            : await attendanceCheckout(formData, true);
      } else {
        response =
          attendanceAction === "checkin"
            ? await attendanceCheckin({ image_base64: attendanceImageDataUrl })
            : await attendanceCheckout({ image_base64: attendanceImageDataUrl });
      }
      setAttendanceResult(response.data);
      setAttendanceImageDataUrl("");
      setAttendanceImageFile(null);
    } catch (err) {
      setAttendanceError(err.response?.data?.error || "Attendance action failed.");
    } finally {
      setAttendanceLoading(false);
    }
  };

  if (!authed) {
    return (
      <UserAuthCard
        mode={authMode}
        username={authUsername}
        password={authPassword}
        email={authEmail}
        workspaceCode={workspaceCode}
        onUsernameChange={setAuthUsername}
        onPasswordChange={setAuthPassword}
        onEmailChange={setAuthEmail}
        onWorkspaceCodeChange={setWorkspaceCode}
        onModeChange={setAuthMode}
        onSubmit={handleAuthSubmit}
        loading={authLoading}
        error={authError}
        notice={authNotice}
      />
    );
  }

  return (
    <div className="min-h-screen px-6 py-10 text-mist">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            {profileRegistered && page === "attendance" && (
              <button
                type="button"
                onClick={() => setPage("settings")}
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-mist/30 px-4 py-2 text-xs font-semibold text-mist hover:border-mist"
              >
                Settings
              </button>
            )}
            {profileRegistered && page !== "attendance" && (
              <button
                type="button"
                onClick={() => setPage("attendance")}
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-mist/30 px-4 py-2 text-xs font-semibold text-mist hover:border-mist"
              >
                Back
              </button>
            )}
            <p className="text-sm uppercase tracking-[0.35em] text-ocean/80">Face ID Attendance</p>
            {page === "settings" && (
              <h1 className="text-4xl font-display font-semibold text-white md:text-5xl">Settings</h1>
            )}
            {page === "change-image" && (
              <h1 className="text-4xl font-display font-semibold text-white md:text-5xl">Change image</h1>
            )}
            {page === "change-job" && (
              <h1 className="text-4xl font-display font-semibold text-white md:text-5xl">Change job</h1>
            )}
            {page === "change-password" && (
              <h1 className="text-4xl font-display font-semibold text-white md:text-5xl">Change password</h1>
            )}
            {page !== "settings" &&
              page !== "change-image" &&
              page !== "change-job" &&
              page !== "change-password" && (
                <>
                  <h1 className="text-4xl font-display font-semibold text-white md:text-5xl">
                    Attendance check-in powered by secure face identity.
                  </h1>
                  <p className="mt-3 max-w-xl text-sm text-mist/70">
                    Check in and out in seconds. Your workspace stays private to your company.
                  </p>
                </>
              )}
          </div>
          {page !== "settings" && (
            <div className="order-first flex flex-col items-center self-end text-center md:order-none md:self-start">
              <p className="mb-2 text-xs font-semibold text-mist/70">
                {profileData?.name || "User"}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-red-400/60 px-4 py-2 text-xs font-semibold text-red-200 hover:border-red-300"
              >
                Logout
              </button>
            </div>
          )}
        </header>

        {page === "register" && (
          <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <CapturePanel
              onCapture={handleRegisterCapture}
              onFileSelect={handleRegisterFileSelect}
              imagePreview={registerPreviewUrl}
            />
            <ProfileRegisterCard
              name={registerName}
              job={registerJob}
              jobs={jobs}
              jobsLoading={jobsLoading}
              onNameChange={setRegisterName}
              onJobChange={setRegisterJob}
              onSubmit={handleRegisterProfile}
              loading={registerLoading}
              error={profileError}
            />
          </section>
        )}

        {page === "change-image" && (
          <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <CapturePanel
              onCapture={handleUpdateCapture}
              onFileSelect={handleUpdateFileSelect}
              imagePreview={updatePreviewUrl}
            />
            <ProfileImageCard
              onSubmit={handleUpdateProfileImage}
              onCancel={() => setPage("settings")}
              loading={updateLoading}
              error={profileError}
            />
          </section>
        )}

        {profileLoading && (
          <div className="rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-mist/70">
            Loading profile...
          </div>
        )}

        {page === "settings" && (
          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="glass rounded-3xl p-6 space-y-4">
              <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Settings</p>
              <h2 className="text-xl font-display text-white">Account settings</h2>
              <button
                type="button"
                onClick={() => setPage("change-image")}
                className="w-full rounded-2xl border border-mist/30 px-4 py-3 text-left text-sm font-semibold text-mist hover:border-mist"
              >
                Change image
              </button>
              <button
                type="button"
                onClick={() => setPage("change-job")}
                className="w-full rounded-2xl border border-mist/30 px-4 py-3 text-left text-sm font-semibold text-mist hover:border-mist"
              >
                Change job
              </button>
              <button
                type="button"
                onClick={() => setPage("change-password")}
                className="w-full rounded-2xl border border-mist/30 px-4 py-3 text-left text-sm font-semibold text-mist hover:border-mist"
              >
                Change password
              </button>
              <div className="rounded-2xl border border-mist/20 bg-slate/70 px-4 py-3 text-sm text-mist/70">
                Keep your image updated for better match accuracy.
              </div>
            </div>
            <div className="glass rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Profile</p>
              {profileData ? (
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <img
                    src={profileData.image_base64 || ""}
                    alt={profileData.name}
                    className="h-14 w-14 rounded-full object-cover ring-1 ring-white/20"
                  />
                  <div>
                    <p className="text-white">{profileData.name}</p>
                    <p className="text-xs text-mist/60">{profileData.job || "No job title"}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-mist/60">Profile not available.</p>
              )}
            </div>
          </section>
        )}

        {page === "change-job" && (
          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <ProfileJobCard
              job={jobChange}
              jobs={jobs}
              jobsLoading={jobsLoading}
              onJobChange={setJobChange}
              onSubmit={handleJobSave}
              onCancel={() => setPage("settings")}
              loading={jobSaving}
              error={profileError}
            />
            <div className="glass rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Current</p>
              {profileData ? (
                <div className="mt-4 space-y-2">
                  <p className="text-white">{profileData.name}</p>
                  <p className="text-xs text-mist/60">{profileData.job || "No job title"}</p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-mist/60">Profile not available.</p>
              )}
            </div>
          </section>
        )}

        {page === "change-password" && (
          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <ProfilePasswordCard
              currentPassword={passwordCurrent}
              newPassword={passwordNext}
              onCurrentPasswordChange={setPasswordCurrent}
              onNewPasswordChange={setPasswordNext}
              onSubmit={handlePasswordSave}
              onCancel={() => setPage("settings")}
              loading={passwordSaving}
              error={profileError}
            />
            <div className="glass rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Security tips</p>
              <p className="mt-3 text-sm text-mist/70">
                Use at least 8 characters with a mix of letters and numbers.
              </p>
            </div>
          </section>
        )}

        {page === "settings" && profileError && (
          <div className="glass rounded-3xl p-6">
            <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {profileError}
            </div>
          </div>
        )}

        {page === "attendance" && profileRegistered && (
          <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6">
              <CapturePanel
                onCapture={handleAttendanceCapture}
                onFileSelect={handleAttendanceFileSelect}
                imagePreview={attendancePreviewUrl}
              />
              <ActionCard
                mode="attendance"
                attendanceAction={attendanceAction}
                onAttendanceActionChange={setAttendanceAction}
                onAttendanceSubmit={handleAttendanceSubmit}
                loading={attendanceLoading}
                error={attendanceError}
              />
            </div>
            <AttendanceStatus attendanceResult={attendanceResult} />
          </section>
        )}
      </div>
    </div>
  );
};

export default App;
