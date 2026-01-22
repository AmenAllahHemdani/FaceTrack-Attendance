import React from "react";

const AttendanceStatus = ({ attendanceResult }) => (
  <div className="glass rounded-3xl p-6 fade-in">
    <p className="text-xs uppercase tracking-[0.3em] text-mist/60">Attendance</p>
    <h3 className="text-xl font-display text-white">Check status</h3>
    {attendanceResult ? (
      <div className="mt-4 text-sm text-mist/80 space-y-2">
        <p>
          Status: <span className="text-white">{attendanceResult.event_type}</span>
        </p>
        <p>
          User: <span className="text-white">{attendanceResult.user?.name}</span>
        </p>
        <p>
          Time: <span className="text-white">{new Date(attendanceResult.timestamp).toLocaleString()}</span>
        </p>
        <p>
          Distance: <span className="text-white">{attendanceResult.distance}</span>
        </p>
        <div className="mt-3 rounded-2xl border border-ocean/40 bg-ocean/10 px-4 py-3 text-sm text-ocean">
          Successfully verified.
        </div>
      </div>
    ) : (
      <p className="mt-3 text-sm text-mist/70">
        After a successful check-in, you will see the confirmation here.
      </p>
    )}
  </div>
);

export default AttendanceStatus;
