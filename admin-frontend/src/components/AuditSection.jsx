import React from "react";

const AuditSection = ({ auditLogs }) => (
  <section className="glass rounded-3xl p-6">
    <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Audit</p>
    <h2 className="text-xl font-display text-white">System activity</h2>
    <div className="mt-4 space-y-3 text-sm">
      {auditLogs.length === 0 && <p className="text-mist/60">No audit logs yet.</p>}
      {auditLogs.map((log) => (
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
  </section>
);

export default AuditSection;
