import React from "react";

const DashboardSection = ({
  dashboardMetrics,
  presentUsers,
  absentUsers,
  recentLogs,
  userPlaceholder,
  onImageClick
}) => (
  <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
    <div className="glass rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Overview</p>
          <h2 className="text-2xl font-display text-white">Attendance snapshot</h2>
          <p className="text-sm text-mist/70">Live attendance health and today’s footprint.</p>
        </div>
        <div className="panel rounded-2xl px-4 py-3 text-xs text-mist/70">
          Present rate
          <div className="mt-2 h-2 w-40 rounded-full bg-white/10">
            <div
              className="h-2 rounded-full bg-lagoon"
              style={{ width: `${dashboardMetrics.presentRate}%` }}
            />
          </div>
          <div className="mt-2 text-sm text-white">{dashboardMetrics.presentRate}%</div>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="panel rounded-2xl px-4 py-4">
          <p className="text-xs text-mist/60">Total users</p>
          <p className="mt-2 text-2xl font-display text-white">{dashboardMetrics.totalUsers}</p>
        </div>
        <div className="panel rounded-2xl px-4 py-4">
          <p className="text-xs text-mist/60">Present today</p>
          <p className="mt-2 text-2xl font-display text-lagoon">{dashboardMetrics.presentToday}</p>
        </div>
        <div className="panel rounded-2xl px-4 py-4">
          <p className="text-xs text-mist/60">Absent today</p>
          <p className="mt-2 text-2xl font-display text-red-300">{dashboardMetrics.absentToday}</p>
        </div>
        <div className="panel rounded-2xl px-4 py-4">
          <p className="text-xs text-mist/60">Check-ins / check-outs</p>
          <p className="mt-2 text-2xl font-display text-white">
            {dashboardMetrics.totalCheckins} / {dashboardMetrics.totalCheckouts}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="panel rounded-2xl px-4 py-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-mist/60">Present roster</p>
            <span className="text-xs text-lagoon">{presentUsers.length}</span>
          </div>
          <div className="mt-3 space-y-2 text-sm">
            {presentUsers.length === 0 && <p className="text-mist/60">No one yet.</p>}
            {presentUsers.slice(0, 6).map((user) => (
              <div
                key={user.id}
                className="relative overflow-hidden rounded-xl px-3 py-2"
                style={{
                  backgroundImage: user.image_base64
                    ? `linear-gradient(90deg, rgba(15,23,42,0.92), rgba(15,23,42,0.4)), url(${user.image_base64})`
                    : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center"
                }}
              >
                <div className="relative z-10 flex items-center justify-between">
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
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    </button>
                    <span className="text-white">{user.name}</span>
                  </div>
                  <span className="text-xs text-mist/60">{user.job || "—"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel rounded-2xl px-4 py-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-mist/60">Absent roster</p>
            <span className="text-xs text-mist/60">{absentUsers.length}</span>
          </div>
          <div className="mt-3 space-y-2 text-sm">
            {absentUsers.length === 0 && <p className="text-mist/60">Everyone checked in.</p>}
            {absentUsers.slice(0, 6).map((user) => (
              <div
                key={user.id}
                className="relative overflow-hidden rounded-xl px-3 py-2"
                style={{
                  backgroundImage: user.image_base64
                    ? `linear-gradient(90deg, rgba(15,23,42,0.92), rgba(15,23,42,0.4)), url(${user.image_base64})`
                    : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center"
                }}
              >
                <div className="relative z-10 flex items-center justify-between">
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
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    </button>
                    <span className="text-white">{user.name}</span>
                  </div>
                  <span className="text-xs text-mist/60">{user.job || "—"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    <div className="space-y-6">
      <div className="glass rounded-3xl p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Recent activity</p>
        <h2 className="text-xl font-display text-white">Audit highlights</h2>
        <div className="mt-4 space-y-3 text-sm">
          {recentLogs.length === 0 && <p className="text-mist/60">No activity yet.</p>}
          {recentLogs.map((log) => (
            <div key={log.id} className="panel rounded-2xl px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-white">{log.event}</p>
                <span className="text-xs text-mist/60">{new Date(log.created_at).toLocaleString()}</span>
              </div>
              <p className="text-xs text-mist/60">
                user_id: {log.user_id ?? "-"} · {log.detail || "-"}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="glass rounded-3xl p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Signals</p>
        <h2 className="text-xl font-display text-white">System pulse</h2>
        <div className="mt-4 space-y-3 text-sm text-mist/70">
          <p>
            Enrollment coverage: <span className="text-white">{dashboardMetrics.totalUsers} profiles</span>
          </p>
          <p>
            Attendance signal: <span className="text-white">{dashboardMetrics.presentRate}% present</span>
          </p>
          <p>
            Last sync: <span className="text-white">{new Date().toLocaleTimeString()}</span>
          </p>
        </div>
      </div>
    </div>
  </section>
);

export default DashboardSection;
