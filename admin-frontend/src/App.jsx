import React, { useEffect, useMemo, useState } from "react";
import LoginForm from "./components/LoginForm.jsx";
import AdminHeader from "./components/AdminHeader.jsx";
import DashboardSection from "./components/DashboardSection.jsx";
import UsersSection from "./components/UsersSection.jsx";
import AnalyticsSection from "./components/AnalyticsSection.jsx";
import JobsSection from "./components/JobsSection.jsx";
import AuditSection from "./components/AuditSection.jsx";
import ImageLightbox from "./components/ImageLightbox.jsx";
import {
  checkAdminHealth,
  clearAdminAuth,
  deleteUser,
  fetchAuditLogs,
  fetchAdminJobs,
  fetchAdminJobsSummary,
  fetchAdminSettings,
  fetchAttendanceDaily,
  fetchAttendanceStats,
  fetchAttendanceSummary,
  fetchUserAttendanceSummary,
  fetchUsers,
  loadAdminAuth,
  resetAttendance,
  resetUserAttendance,
  setAdminAuth,
  setAdminAuthToken,
  updateAdminSettings,
  updateAttendanceAdjustments,
  updateUser,
  createAdminJob,
  deleteAdminJob,
  signIn,
  signUp
} from "./api.js";

const App = () => {
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("admin");
  const [workspaceCode, setWorkspaceCode] = useState("");
  const [authMode, setAuthMode] = useState("signin");
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState({});
  const [jobs, setJobs] = useState([]);
  const [jobsSummary, setJobsSummary] = useState([]);
  const [newJob, setNewJob] = useState("");
  const [jobsError, setJobsError] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedId, setSelectedId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editJob, setEditJob] = useState("");
  const [editStatus, setEditStatus] = useState("active");
  const [editPassword, setEditPassword] = useState("");
  const [editScheduleStart, setEditScheduleStart] = useState("09:00");
  const [editScheduleEnd, setEditScheduleEnd] = useState("17:00");
  const [editPenaltyPerMinute, setEditPenaltyPerMinute] = useState("");
  const [editEarlyPenaltyPerMinute, setEditEarlyPenaltyPerMinute] = useState("");
  const [editFile, setEditFile] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [settings, setSettings] = useState({ grace_minutes: 5, penalty_per_minute: 1, early_penalty_per_minute: 1 });
  const [summary, setSummary] = useState({ totals: null, users: [] });
  const [dailySummary, setDailySummary] = useState([]);
  const [selectedSummary, setSelectedSummary] = useState(null);
  const [adjustLate, setAdjustLate] = useState(0);
  const [adjustOvertime, setAdjustOvertime] = useState(0);
  const [adjustEarlyLeave, setAdjustEarlyLeave] = useState(0);
  const [adjustPenalty, setAdjustPenalty] = useState(0);
  const [lightboxImage, setLightboxImage] = useState(null);

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedId),
    [users, selectedId]
  );

  const dashboardMetrics = useMemo(() => {
    const stats = Object.values(attendanceStats);
    const totalUsers = users.length;
    const presentToday = stats.filter((user) => user.present_today).length;
    const totalCheckins = stats.reduce((sum, user) => sum + (user.total_checkins || 0), 0);
    const totalCheckouts = stats.reduce((sum, user) => sum + (user.total_checkouts || 0), 0);
    const absentToday = Math.max(totalUsers - presentToday, 0);
    const presentRate = totalUsers > 0 ? Math.round((presentToday / totalUsers) * 100) : 0;
    return {
      totalUsers,
      presentToday,
      absentToday,
      totalCheckins,
      totalCheckouts,
      presentRate
    };
  }, [attendanceStats, users.length]);

  const recentLogs = useMemo(() => auditLogs.slice(0, 6), [auditLogs]);
  const presentUsers = useMemo(
    () => users.filter((user) => attendanceStats[user.id]?.present_today),
    [attendanceStats, users]
  );
  const absentUsers = useMemo(
    () => users.filter((user) => !attendanceStats[user.id]?.present_today),
    [attendanceStats, users]
  );

  const userPlaceholder = (name = "U") => {
    const initial = name.trim().charAt(0).toUpperCase() || "U";
    const svg = `<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"96\" height=\"96\"><rect width=\"100%\" height=\"100%\" fill=\"#1f2937\"/><text x=\"50%\" y=\"54%\" fill=\"#e5e7eb\" font-family=\"Space Grotesk, sans-serif\" font-size=\"42\" text-anchor=\"middle\" dominant-baseline=\"middle\">${initial}</text></svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  };

  useEffect(() => {
    if (selectedUser) {
      setEditName(selectedUser.name || "");
      setEditJob(selectedUser.job || "");
      setEditStatus(selectedUser.status || "active");
      setEditPassword("");
      setEditScheduleStart(selectedUser.schedule_start || "09:00");
      setEditScheduleEnd(selectedUser.schedule_end || "17:00");
      setEditPenaltyPerMinute(
        selectedUser.penalty_per_minute !== null && selectedUser.penalty_per_minute !== undefined
          ? String(selectedUser.penalty_per_minute)
          : ""
      );
      setEditEarlyPenaltyPerMinute(
        selectedUser.early_penalty_per_minute !== null && selectedUser.early_penalty_per_minute !== undefined
          ? String(selectedUser.early_penalty_per_minute)
          : ""
      );
    }
  }, [selectedUser]);

  const bootstrap = async () => {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      await checkAdminHealth();
      setAuthed(true);
      await loadData();
    } catch (err) {
      clearAdminAuth();
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    const [
      usersResponse,
      auditResponse,
      attendanceResponse,
      jobsResponse,
      jobsSummaryResponse,
      settingsResponse,
      summaryResponse,
      dailyResponse
    ] = await Promise.all([
      fetchUsers(),
      fetchAuditLogs(),
      fetchAttendanceStats(),
      fetchAdminJobs(),
      fetchAdminJobsSummary(),
      fetchAdminSettings(),
      fetchAttendanceSummary(),
      fetchAttendanceDaily()
    ]);
    setUsers(usersResponse.data.users || []);
    setAuditLogs(auditResponse.data.logs || []);
    const statsMap = {};
    (attendanceResponse.data.users || []).forEach((user) => {
      statsMap[user.id] = user;
    });
    setAttendanceStats(statsMap);
    setJobs(jobsResponse.data.jobs || []);
    setJobsSummary(jobsSummaryResponse.data.jobs || []);
    setSettings(settingsResponse.data || { grace_minutes: 5, penalty_per_minute: 1, early_penalty_per_minute: 1 });
    setSummary(summaryResponse.data || { totals: null, users: [] });
    setDailySummary(dailyResponse.data.days || []);
    if (usersResponse.data.users?.length) {
      setSelectedId(usersResponse.data.users[0].id);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("auth");
    if (token) {
      setAdminAuthToken(token);
      params.delete("auth");
      const cleanUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
      window.history.replaceState({}, "", cleanUrl);
    }
    if (loadAdminAuth()) {
      bootstrap();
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

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const response = await signIn({ username: username.trim(), password });
      if (response.data.role !== "admin") {
        setError("This account does not have admin access.");
        return;
      }
      setAdminAuth(username.trim(), password);
      await checkAdminHealth();
      setAuthed(true);
      await loadData();
      setUsername("");
      setPassword("");
    } catch (err) {
      clearAdminAuth();
      setError("Invalid admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const response = await signUp({
        username: username.trim(),
        password,
        email: email.trim(),
        role,
        workspace_code: workspaceCode.trim()
      });
      if (response.data.role === "admin") {
        setAdminAuth(username.trim(), password);
        await checkAdminHealth();
        setAuthed(true);
        await loadData();
      } else {
        setNotice("User account created. Admin access requires an admin role.");
        setAuthMode("signin");
      }
      setPassword("");
      setEmail("");
      setWorkspaceCode("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearAdminAuth();
    setAuthed(false);
  };

  const handleImageClick = (payload, event) => {
    if (!payload?.src) return;
    let anchor = payload.anchor || null;
    if (!anchor && event?.currentTarget?.getBoundingClientRect) {
      const rect = event.currentTarget.getBoundingClientRect();
      anchor = { x: rect.right, y: rect.top };
    }
    setLightboxImage({ ...payload, anchor });
  };

  const handleCloseLightbox = () => {
    setLightboxImage(null);
  };

  const handleSelectUser = (user) => {
    setSelectedId(user.id);
    setEditName(user.name || "");
    setEditJob(user.job || "");
    setEditFile(null);
    setShowEditor(false);
  };

  const handleOpenEditor = (user) => {
    setSelectedId(user.id);
    setEditName(user.name || "");
    setEditJob(user.job || "");
    setEditStatus(user.status || "active");
    setEditPassword("");
    setEditScheduleStart(user.schedule_start || "09:00");
    setEditScheduleEnd(user.schedule_end || "17:00");
    setEditPenaltyPerMinute(
      user.penalty_per_minute !== null && user.penalty_per_minute !== undefined
        ? String(user.penalty_per_minute)
        : ""
    );
    setEditEarlyPenaltyPerMinute(
      user.early_penalty_per_minute !== null && user.early_penalty_per_minute !== undefined
        ? String(user.early_penalty_per_minute)
        : ""
    );
    setEditFile(null);
    setShowEditor(true);
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;
    setLoading(true);
    setError("");
    try {
      let payload;
      let isFormData = false;
      if (editFile) {
        payload = new FormData();
        payload.append("image", editFile);
        payload.append("name", editName.trim());
        payload.append("job", editJob.trim());
        payload.append("status", editStatus);
        payload.append("schedule_start", editScheduleStart);
        payload.append("schedule_end", editScheduleEnd);
        if (editPenaltyPerMinute !== "") {
          payload.append("penalty_per_minute", editPenaltyPerMinute);
        }
        if (editEarlyPenaltyPerMinute !== "") {
          payload.append("early_penalty_per_minute", editEarlyPenaltyPerMinute);
        }
        if (editPassword.trim()) {
          payload.append("password", editPassword.trim());
        }
        isFormData = true;
      } else {
        payload = {
          name: editName.trim(),
          job: editJob.trim(),
          status: editStatus,
          schedule_start: editScheduleStart,
          schedule_end: editScheduleEnd
        };
        if (editPenaltyPerMinute !== "") {
          payload.penalty_per_minute = Number(editPenaltyPerMinute);
        }
        if (editEarlyPenaltyPerMinute !== "") {
          payload.early_penalty_per_minute = Number(editEarlyPenaltyPerMinute);
        }
        if (editPassword.trim()) {
          payload.password = editPassword.trim();
        }
      }
      await updateUser(selectedUser.id, payload, isFormData);
      await loadData();
      setShowEditor(false);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update user.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setLoading(true);
    setError("");
    try {
      await deleteUser(selectedUser.id);
      await loadData();
      setSelectedId(null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete user.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async () => {
    setJobsError("");
    const name = newJob.trim();
    if (!name) {
      setJobsError("Job name is required.");
      return;
    }
    setLoading(true);
    try {
      await createAdminJob({ name });
      setNewJob("");
      await loadData();
    } catch (err) {
      setJobsError(err.response?.data?.error || "Failed to create job.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    setJobsError("");
    setLoading(true);
    try {
      await deleteAdminJob(jobId);
      await loadData();
    } catch (err) {
      setJobsError(err.response?.data?.error || "Failed to delete job.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async () => {
    setJobsError("");
    setLoading(true);
    try {
      await updateAdminSettings(settings);
      await loadData();
    } catch (err) {
      setJobsError(err.response?.data?.error || "Failed to update settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoadUserSummary = async (userId) => {
    setLoading(true);
    try {
      const response = await fetchUserAttendanceSummary(userId);
      setSelectedSummary(response.data);
      const adjustment = response.data.adjustment || {
        late_minutes: 0,
        overtime_minutes: 0,
        early_leave_minutes: 0,
        penalty_total: 0
      };
      setAdjustLate(adjustment.late_minutes);
      setAdjustOvertime(adjustment.overtime_minutes);
      setAdjustEarlyLeave(adjustment.early_leave_minutes);
      setAdjustPenalty(adjustment.penalty_total);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load user summary.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetAttendance = async () => {
    setError("");
    setLoading(true);
    try {
      await resetAttendance();
      await loadData();
      setSelectedSummary(null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reset attendance.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetUserAttendance = async (userId) => {
    setError("");
    setLoading(true);
    try {
      await resetUserAttendance(userId);
      await loadData();
      setSelectedSummary(null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reset user attendance.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAdjustments = async () => {
    if (!selectedSummary?.user?.id) return;
    setLoading(true);
    try {
      await updateAttendanceAdjustments(selectedSummary.user.id, {
        late_minutes: Number(adjustLate),
        overtime_minutes: Number(adjustOvertime),
        early_leave_minutes: Number(adjustEarlyLeave),
        penalty_total: Number(adjustPenalty)
      });
      await handleLoadUserSummary(selectedSummary.user.id);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update adjustments.");
    } finally {
      setLoading(false);
    }
  };

  if (!authed) {
    return (
      <LoginForm
        mode={authMode}
        username={username}
        password={password}
        email={email}
        role={role}
        workspaceCode={workspaceCode}
        onUsernameChange={setUsername}
        onPasswordChange={setPassword}
        onEmailChange={setEmail}
        onRoleChange={setRole}
        onWorkspaceCodeChange={setWorkspaceCode}
        onModeChange={setAuthMode}
        onSubmit={authMode === "signup" ? handleSignup : handleLogin}
        loading={loading}
        error={error}
        notice={notice}
      />
    );
  }

  return (
    <div className="min-h-screen px-6 py-10 text-mist">
      <ImageLightbox
        src={lightboxImage?.src}
        name={lightboxImage?.name}
        job={lightboxImage?.job}
        alt={lightboxImage?.alt}
        anchor={lightboxImage?.anchor}
        onClose={handleCloseLightbox}
      />
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminHeader activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout} />

        {error && (
          <div className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {activeTab === "dashboard" && (
          <DashboardSection
            dashboardMetrics={dashboardMetrics}
            presentUsers={presentUsers}
            absentUsers={absentUsers}
            recentLogs={recentLogs}
            userPlaceholder={userPlaceholder}
            onImageClick={handleImageClick}
          />
        )}
        {activeTab === "users" && (
          <UsersSection
            users={users}
            selectedId={selectedId}
            attendanceStats={attendanceStats}
            onSelectUser={handleSelectUser}
            onOpenEditor={handleOpenEditor}
            showEditor={showEditor}
            selectedUser={selectedUser}
            editName={editName}
            editJob={editJob}
            editStatus={editStatus}
            editPassword={editPassword}
            editScheduleStart={editScheduleStart}
            editScheduleEnd={editScheduleEnd}
            editPenaltyPerMinute={editPenaltyPerMinute}
            editEarlyPenaltyPerMinute={editEarlyPenaltyPerMinute}
            jobs={jobs}
            settings={settings}
            onEditName={setEditName}
            onEditJob={setEditJob}
            onEditStatus={setEditStatus}
            onEditPassword={setEditPassword}
            onEditScheduleStart={setEditScheduleStart}
            onEditScheduleEnd={setEditScheduleEnd}
            onEditPenaltyPerMinute={setEditPenaltyPerMinute}
            onEditEarlyPenaltyPerMinute={setEditEarlyPenaltyPerMinute}
            onEditFile={setEditFile}
            onUpdateUser={handleUpdateUser}
            onCancelEditor={() => setShowEditor(false)}
            onResetUserAttendance={handleResetUserAttendance}
            onDeleteUser={handleDeleteUser}
            loading={loading}
            userPlaceholder={userPlaceholder}
            onImageClick={handleImageClick}
          />
        )}
        {activeTab === "analytics" && (
          <AnalyticsSection
            summary={summary}
            dailySummary={dailySummary}
            settings={settings}
            onSettingsChange={setSettings}
            onSaveSettings={handleUpdateSettings}
            onResetAttendance={handleResetAttendance}
            onSelectUser={handleLoadUserSummary}
            selectedSummary={selectedSummary}
            adjustLate={adjustLate}
            adjustOvertime={adjustOvertime}
            adjustEarlyLeave={adjustEarlyLeave}
            adjustPenalty={adjustPenalty}
            onAdjustLate={setAdjustLate}
            onAdjustOvertime={setAdjustOvertime}
            onAdjustEarlyLeave={setAdjustEarlyLeave}
            onAdjustPenalty={setAdjustPenalty}
            onSaveAdjustments={handleSaveAdjustments}
            loading={loading}
            userPlaceholder={userPlaceholder}
            onImageClick={handleImageClick}
          />
        )}
        {activeTab === "jobs" && (
          <JobsSection
            jobsSummary={jobsSummary}
            newJob={newJob}
            error={jobsError}
            onNewJobChange={setNewJob}
            onCreateJob={handleCreateJob}
            onDeleteJob={handleDeleteJob}
            loading={loading}
            userPlaceholder={userPlaceholder}
            onImageClick={handleImageClick}
          />
        )}
        {activeTab === "audit" && <AuditSection auditLogs={auditLogs} />}
      </div>
    </div>
  );
};

export default App;
