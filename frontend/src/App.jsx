const App = () => {
  const baseHost = typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}`
    : "http://localhost";
  const userBaseUrl = import.meta.env.VITE_USER_APP_URL || `${baseHost}:5177`;
  const adminBaseUrl = import.meta.env.VITE_ADMIN_APP_URL || `${baseHost}:5174`;

  const authLink = (baseUrl, mode) => {
    const joiner = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${joiner}mode=${mode}`;
  };

  return (
    <div className="min-h-screen px-6 py-12 text-mist">
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <header
          className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center fade-in"
          style={{ animationDelay: "120ms" }}
        >
          <div className="space-y-6">
            <p className="text-xs uppercase tracking-[0.4em] text-ocean/80">Face ID Studio</p>
            <h1 className="text-4xl font-display font-semibold text-white sm:text-5xl lg:text-6xl">
              Attendance intelligence that feels human, precise, and instant.
            </h1>
            <p className="max-w-xl text-base text-mist/70">
              Run face verification, liveness checks, and attendance flows from a single system.
              Launch a user workspace or step into the admin console in seconds.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={authLink(userBaseUrl, "signin")}
                className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate hover:bg-mist"
              >
                User log in
              </a>
              <a
                href={authLink(userBaseUrl, "signup")}
                className="rounded-full border border-mist/40 px-5 py-3 text-sm font-semibold text-mist hover:border-mist"
              >
                User sign up
              </a>
              <a
                href={authLink(adminBaseUrl, "signin")}
                className="rounded-full bg-ocean px-5 py-3 text-sm font-semibold text-ink hover:bg-ocean/80"
              >
                Admin log in
              </a>
              <a
                href={authLink(adminBaseUrl, "signup")}
                className="rounded-full border border-ocean/40 px-5 py-3 text-sm font-semibold text-ocean hover:border-ocean"
              >
                Admin sign up
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.3em] text-mist/50">
              <span>Live Face Match</span>
              <span>Attendance Analytics</span>
              <span>Role-based Access</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -right-8 top-8 h-40 w-40 rounded-full bg-sunrise/30 blur-3xl" />
            <div className="absolute -left-8 bottom-10 h-32 w-32 rounded-full bg-ocean/30 blur-3xl" />
            <div className="glass relative space-y-6 rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Live Pulse</p>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Active
                </span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-mist/60">Recognition latency</span>
                  <span className="text-sm font-semibold text-white">0.9s</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate/70">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-ocean via-sky-400 to-sunrise" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-mist/60">Liveness confidence</span>
                  <span className="text-sm font-semibold text-white">98%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate/70">
                  <div className="h-full w-5/6 rounded-full bg-gradient-to-r from-emerald-400 via-ocean to-sky-400" />
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate/50 px-4 py-3 text-xs text-mist/70">
                See who checked in, who is running late, and how your day is trending - all in one
                dashboard.
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-3 fade-in" style={{ animationDelay: "220ms" }}>
          {[
            {
              title: "Liveness-first verification",
              copy: "Capture blink signals and face embeddings together for higher trust at the door."
            },
            {
              title: "Attendance with context",
              copy: "Instantly see check-ins, check-outs, and daily insights without manual reports."
            },
            {
              title: "Workspace-ready roles",
              copy: "Separate admin workflows from user attendance flows with dedicated portals."
            }
          ].map((item) => (
            <div key={item.title} className="panel rounded-3xl p-6">
              <h3 className="text-lg font-display text-white">{item.title}</h3>
              <p className="mt-3 text-sm text-mist/70">{item.copy}</p>
            </div>
          ))}
        </section>

        <section
          className="grid gap-6 lg:grid-cols-[1fr_1fr] fade-in"
          style={{ animationDelay: "320ms" }}
        >
          <div className="panel rounded-3xl p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-mist/60">How it works</p>
            <div className="mt-6 space-y-4">
              {[
                "Enroll with a high-quality capture or upload.",
                "Verify every attendance event with face + liveness checks.",
                "Review analytics, adjust settings, and export summaries."
              ].map((step, index) => (
                <div key={step} className="flex gap-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-mist/30 text-xs font-semibold text-mist">
                    {index + 1}
                  </div>
                  <p className="text-sm text-mist/70">{step}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="panel rounded-3xl p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Powered by signals</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { label: "Face embeddings", value: "512d vectors" },
                { label: "Match tolerance", value: "Configurable" },
                { label: "Audit trails", value: "Timestamped" },
                { label: "Role controls", value: "Admin + User" }
              ].map((signal) => (
                <div key={signal.label} className="rounded-2xl border border-mist/10 bg-slate/60 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-mist/50">{signal.label}</p>
                  <p className="mt-2 text-sm font-semibold text-white">{signal.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2 fade-in" style={{ animationDelay: "420ms" }}>
          <div className="glass rounded-3xl p-6">
            <h3 className="text-2xl font-display text-white">User workspace</h3>
            <p className="mt-3 text-sm text-mist/70">
              Register, check in, and manage your profile with a user-first attendance experience.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={authLink(userBaseUrl, "signin")}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate hover:bg-mist"
              >
                User log in
              </a>
              <a
                href={authLink(userBaseUrl, "signup")}
                className="rounded-full border border-mist/40 px-4 py-2 text-xs font-semibold text-mist hover:border-mist"
              >
                User sign up
              </a>
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <h3 className="text-2xl font-display text-white">Admin console</h3>
            <p className="mt-3 text-sm text-mist/70">
              Configure attendance policies, manage users, and review analytics in real time.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={authLink(adminBaseUrl, "signin")}
                className="rounded-full bg-ocean px-4 py-2 text-xs font-semibold text-ink hover:bg-ocean/80"
              >
                Admin log in
              </a>
              <a
                href={authLink(adminBaseUrl, "signup")}
                className="rounded-full border border-ocean/40 px-4 py-2 text-xs font-semibold text-ocean hover:border-ocean"
              >
                Admin sign up
              </a>
            </div>
          </div>
        </section>

        <footer className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs uppercase tracking-[0.3em] text-mist/50 sm:flex-row sm:items-center">
          <span>Face ID Attendance</span>
          <span>Built with Flask + React</span>
        </footer>
      </div>
    </div>
  );
};

export default App;
