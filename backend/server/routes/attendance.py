import base64
import os
import pickle
from datetime import datetime

import face_recognition
import numpy as np
from flask import Blueprint, jsonify, request, g

from db import get_connection
from server.security import require_admin, require_user
from server.utils import (
    encode_image_bytes,
    extract_face_encoding,
    get_attendance_settings,
    get_image_from_request,
    log_event,
    parse_schedule_time,
    compute_user_attendance,
)

attendance_bp = Blueprint("attendance", __name__)


def _attendance_event(event_type):
    image, error = get_image_from_request()
    if error:
        return jsonify({"error": error}), 400

    image_bgr, image_bytes = image
    encoding, error = extract_face_encoding(image_bgr)
    if error:
        return jsonify({"error": error}), 400

    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            rows = conn.execute(
                "SELECT id, name, encoding FROM users WHERE status = 'active' AND admin_id IS NULL"
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, name, encoding FROM users WHERE status = 'active' AND admin_id = ?",
                (admin_id,),
            ).fetchall()

    if not rows:
        return jsonify({"error": "No registered users."}), 400

    known_encodings = []
    metadata = []
    for row in rows:
        known_encodings.append(pickle.loads(row["encoding"]))
        metadata.append({"id": row["id"], "name": row["name"]})

    distances = face_recognition.face_distance(known_encodings, encoding)
    best_index = int(np.argmin(distances))
    distance = float(distances[best_index])
    tolerance = float(os.getenv("FACE_TOLERANCE", "0.6"))
    is_match = distance <= tolerance
    if not is_match:
        log_event("attendance_failed", detail=f"distance={distance:.4f}")
        return jsonify({"error": "Face verification failed.", "distance": round(distance, 4)}), 401

    stored_image = image_bytes or encode_image_bytes(image_bgr)
    created_at = datetime.now().isoformat()
    matched_user = metadata[best_index]
    with get_connection() as conn:
        last_row = conn.execute(
            "SELECT event_type FROM attendance WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
            (matched_user["id"],),
        ).fetchone()
        if last_row and last_row["event_type"] == event_type:
            return (
                jsonify({"error": f"Already {event_type}."}),
                400,
            )
    with get_connection() as conn:
        conn.execute(
            "INSERT INTO attendance (user_id, admin_id, event_type, image, created_at) VALUES (?, ?, ?, ?, ?)",
            (matched_user["id"], admin_id, event_type, stored_image, created_at),
        )
        conn.commit()

    log_event(
        f"attendance_{event_type}",
        user_id=matched_user["id"],
        detail=f"distance={distance:.4f}",
    )
    return jsonify(
        {
            "message": "Attendance saved.",
            "user": matched_user,
            "event_type": event_type,
            "timestamp": created_at,
            "distance": round(distance, 4),
        }
    )


@attendance_bp.route("/api/attendance/checkin", methods=["POST"])
@require_user
def attendance_checkin():
    return _attendance_event("checkin")


@attendance_bp.route("/api/attendance/checkout", methods=["POST"])
@require_user
def attendance_checkout():
    return _attendance_event("checkout")


@attendance_bp.route("/api/attendance/stats", methods=["GET"])
@require_admin
def attendance_stats():
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            users = conn.execute(
                "SELECT id, name, job FROM users WHERE admin_id IS NULL ORDER BY name ASC"
            ).fetchall()
            attendance = conn.execute(
                "SELECT user_id, event_type, created_at FROM attendance WHERE admin_id IS NULL ORDER BY created_at DESC"
            ).fetchall()
        else:
            users = conn.execute(
                "SELECT id, name, job FROM users WHERE admin_id = ? ORDER BY name ASC",
                (admin_id,),
            ).fetchall()
            attendance = conn.execute(
                "SELECT user_id, event_type, created_at FROM attendance WHERE admin_id = ? ORDER BY created_at DESC",
                (admin_id,),
            ).fetchall()

    attendance_by_user = {}
    for row in attendance:
        attendance_by_user.setdefault(row["user_id"], []).append(
            (row["event_type"], row["created_at"])
        )

    today = datetime.now().date().isoformat()
    stats = []
    for user in users:
        records = attendance_by_user.get(user["id"], [])
        last_entry = records[0] if records else None
        last_event_at = last_entry[1] if last_entry else None
        last_event_type = last_entry[0] if last_entry else None
        present_today = False
        if last_entry and last_entry[1].startswith(today):
            present_today = last_entry[0] == "checkin"
        stats.append(
            {
                "id": user["id"],
                "name": user["name"],
                "job": user["job"],
                "total_checkins": len([record for record in records if record[0] == "checkin"]),
                "total_checkouts": len([record for record in records if record[0] == "checkout"]),
                "last_event_at": last_event_at,
                "last_event_type": last_event_type,
                "present_today": present_today,
            }
        )

    return jsonify({"users": stats})


@attendance_bp.route("/api/admin/settings", methods=["GET"])
@require_admin
def get_settings():
    return jsonify(get_attendance_settings())


@attendance_bp.route("/api/admin/settings", methods=["PUT"])
@require_admin
def update_settings():
    payload = request.get_json(silent=True) or {}
    grace_minutes = payload.get("grace_minutes")
    penalty_per_minute = payload.get("penalty_per_minute")
    early_penalty_per_minute = payload.get("early_penalty_per_minute")
    if grace_minutes is None or penalty_per_minute is None or early_penalty_per_minute is None:
        return jsonify({"error": "grace_minutes, penalty_per_minute, and early_penalty_per_minute are required."}), 400
    with get_connection() as conn:
        conn.execute(
            "UPDATE attendance_settings SET grace_minutes = ?, penalty_per_minute = ?, early_penalty_per_minute = ? WHERE id = 1",
            (int(grace_minutes), float(penalty_per_minute), float(early_penalty_per_minute)),
        )
        conn.commit()
    log_event("admin_update_settings")
    return jsonify({"message": "Settings updated."})


@attendance_bp.route("/api/admin/attendance/summary", methods=["GET"])
@require_admin
def attendance_summary():
    admin_id = getattr(g, "admin_id", None)
    settings = get_attendance_settings()
    with get_connection() as conn:
        if admin_id is None:
            users = conn.execute(
                """
                SELECT id, name, job, schedule_start, schedule_end, penalty_per_minute, early_penalty_per_minute, image
                FROM users WHERE admin_id IS NULL ORDER BY name ASC
                """
            ).fetchall()
        else:
            users = conn.execute(
                """
                SELECT id, name, job, schedule_start, schedule_end, penalty_per_minute, early_penalty_per_minute, image
                FROM users WHERE admin_id = ? ORDER BY name ASC
                """,
                (admin_id,),
            ).fetchall()
        adjustments = conn.execute(
            "SELECT user_id, late_minutes, overtime_minutes, early_leave_minutes, penalty_total FROM attendance_adjustments"
        ).fetchall()

    summaries = []
    totals = {"late_minutes": 0, "overtime_minutes": 0, "early_leave_minutes": 0, "penalty_total": 0.0}
    adjustment_map = {row["user_id"]: row for row in adjustments}
    with get_connection() as conn:
        for user in users:
            records = conn.execute(
                "SELECT event_type, created_at FROM attendance WHERE user_id = ? ORDER BY created_at ASC",
                (user["id"],),
            ).fetchall()
            schedule_start = parse_schedule_time(user["schedule_start"])
            schedule_end = parse_schedule_time(user["schedule_end"])
            overrides = {
                "penalty_per_minute": user["penalty_per_minute"],
                "early_penalty_per_minute": user["early_penalty_per_minute"],
            }
            summary = compute_user_attendance(records, schedule_start, schedule_end, settings, overrides)
            adjustment = adjustment_map.get(user["id"])
            if adjustment:
                summary["total_late_minutes"] += adjustment["late_minutes"]
                summary["total_overtime_minutes"] += adjustment["overtime_minutes"]
                summary["total_early_leave_minutes"] += adjustment["early_leave_minutes"]
                summary["total_penalty"] += adjustment["penalty_total"]

            totals["late_minutes"] += summary["total_late_minutes"]
            totals["overtime_minutes"] += summary["total_overtime_minutes"]
            totals["early_leave_minutes"] += summary["total_early_leave_minutes"]
            totals["penalty_total"] += summary["total_penalty"]
            image_data = None
            if user["image"]:
                image_data = f"data:image/jpeg;base64,{base64.b64encode(user['image']).decode('utf-8')}"
            summaries.append(
                {
                    "id": user["id"],
                    "name": user["name"],
                    "job": user["job"],
                    "schedule_start": user["schedule_start"],
                    "schedule_end": user["schedule_end"],
                    "total_late_minutes": summary["total_late_minutes"],
                    "total_overtime_minutes": summary["total_overtime_minutes"],
                    "total_early_leave_minutes": summary["total_early_leave_minutes"],
                    "total_penalty": summary["total_penalty"],
                    "image_base64": image_data,
                    "adjustment": dict(adjustment) if adjustment else None,
                }
            )

    totals["penalty_total"] = round(totals["penalty_total"], 2)
    return jsonify({"totals": totals, "users": summaries})


@attendance_bp.route("/api/admin/attendance/daily", methods=["GET"])
@require_admin
def attendance_daily():
    admin_id = getattr(g, "admin_id", None)
    settings = get_attendance_settings()
    with get_connection() as conn:
        if admin_id is None:
            users = conn.execute(
                """
                SELECT id, name, job, schedule_start, schedule_end, penalty_per_minute, early_penalty_per_minute, image
                FROM users WHERE admin_id IS NULL ORDER BY name ASC
                """
            ).fetchall()
        else:
            users = conn.execute(
                """
                SELECT id, name, job, schedule_start, schedule_end, penalty_per_minute, early_penalty_per_minute, image
                FROM users WHERE admin_id = ? ORDER BY name ASC
                """,
                (admin_id,),
            ).fetchall()
        records_by_user = {
            row["id"]: conn.execute(
                "SELECT event_type, created_at FROM attendance WHERE user_id = ? ORDER BY created_at ASC",
                (row["id"],),
            ).fetchall()
            for row in users
        }

    daily = {}
    for user in users:
        overrides = {
            "penalty_per_minute": user["penalty_per_minute"],
            "early_penalty_per_minute": user["early_penalty_per_minute"],
        }
        schedule_start = parse_schedule_time(user["schedule_start"])
        schedule_end = parse_schedule_time(user["schedule_end"])
        summary = compute_user_attendance(
            records_by_user.get(user["id"], []),
            schedule_start,
            schedule_end,
            settings,
            overrides,
        )
        image_data = None
        if user["image"]:
            image_data = f"data:image/jpeg;base64,{base64.b64encode(user['image']).decode('utf-8')}"
        for day in summary["daily"]:
            if day["late_minutes"] == 0 and day["penalty"] == 0:
                continue
            daily.setdefault(day["date"], []).append(
                {
                    "id": user["id"],
                    "name": user["name"],
                    "image_base64": image_data,
                    "late_minutes": day["late_minutes"],
                    "penalty": day["penalty"],
                }
            )

    days = []
    for date_key in sorted(daily.keys()):
        users_for_day = daily[date_key]
        total_late = sum(item["late_minutes"] for item in users_for_day)
        total_penalty = round(sum(item["penalty"] for item in users_for_day), 2)
        days.append(
            {
                "date": date_key,
                "total_late_minutes": total_late,
                "total_penalty": total_penalty,
                "users": users_for_day,
            }
        )

    return jsonify({"days": days})


@attendance_bp.route("/api/admin/users/<int:user_id>/attendance/summary", methods=["GET"])
@require_admin
def user_attendance_summary(user_id):
    admin_id = getattr(g, "admin_id", None)
    settings = get_attendance_settings()
    with get_connection() as conn:
        if admin_id is None:
            user = conn.execute(
                """
                SELECT id, name, job, schedule_start, schedule_end, penalty_per_minute, early_penalty_per_minute, image
                FROM users WHERE id = ? AND admin_id IS NULL
                """,
                (user_id,),
            ).fetchone()
        else:
            user = conn.execute(
                """
                SELECT id, name, job, schedule_start, schedule_end, penalty_per_minute, early_penalty_per_minute, image
                FROM users WHERE id = ? AND admin_id = ?
                """,
                (user_id, admin_id),
            ).fetchone()
        if not user:
            return jsonify({"error": "User not found."}), 404
        records = conn.execute(
            "SELECT event_type, created_at FROM attendance WHERE user_id = ? ORDER BY created_at ASC",
            (user_id,),
        ).fetchall()
        adjustment = conn.execute(
            "SELECT late_minutes, overtime_minutes, early_leave_minutes, penalty_total FROM attendance_adjustments WHERE user_id = ?",
            (user_id,),
        ).fetchone()

    schedule_start = parse_schedule_time(user["schedule_start"])
    schedule_end = parse_schedule_time(user["schedule_end"])
    overrides = {
        "penalty_per_minute": user["penalty_per_minute"],
        "early_penalty_per_minute": user["early_penalty_per_minute"],
    }
    summary = compute_user_attendance(records, schedule_start, schedule_end, settings, overrides)
    if adjustment:
        summary["total_late_minutes"] += adjustment["late_minutes"]
        summary["total_overtime_minutes"] += adjustment["overtime_minutes"]
        summary["total_early_leave_minutes"] += adjustment["early_leave_minutes"]
        summary["total_penalty"] += adjustment["penalty_total"]
    summary["total_penalty"] = round(summary["total_penalty"], 2)
    summary["daily"] = summary["daily"][-14:]
    image_data = None
    if user["image"]:
        image_data = f"data:image/jpeg;base64,{base64.b64encode(user['image']).decode('utf-8')}"
    return jsonify(
        {
            "user": {
                "id": user["id"],
                "name": user["name"],
                "job": user["job"],
                "schedule_start": user["schedule_start"],
                "schedule_end": user["schedule_end"],
                "image_base64": image_data,
            },
            "summary": summary,
            "settings": settings,
            "adjustment": dict(adjustment) if adjustment else None,
        }
    )


@attendance_bp.route("/api/admin/users/<int:user_id>/attendance/adjustments", methods=["PUT"])
@require_admin
def update_attendance_adjustments(user_id):
    admin_id = getattr(g, "admin_id", None)
    payload = request.get_json(silent=True) or {}
    late_minutes = int(payload.get("late_minutes", 0))
    overtime_minutes = int(payload.get("overtime_minutes", 0))
    early_leave_minutes = int(payload.get("early_leave_minutes", 0))
    penalty_total = float(payload.get("penalty_total", 0.0))
    with get_connection() as conn:
        if admin_id is None:
            user = conn.execute(
                "SELECT id FROM users WHERE id = ? AND admin_id IS NULL",
                (user_id,),
            ).fetchone()
        else:
            user = conn.execute(
                "SELECT id FROM users WHERE id = ? AND admin_id = ?",
                (user_id, admin_id),
            ).fetchone()
        if not user:
            return jsonify({"error": "User not found."}), 404
        conn.execute(
            """
            INSERT INTO attendance_adjustments (user_id, late_minutes, overtime_minutes, early_leave_minutes, penalty_total)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                late_minutes = excluded.late_minutes,
                overtime_minutes = excluded.overtime_minutes,
                early_leave_minutes = excluded.early_leave_minutes,
                penalty_total = excluded.penalty_total
            """,
            (user_id, late_minutes, overtime_minutes, early_leave_minutes, penalty_total),
        )
        conn.commit()
    log_event("admin_update_attendance_adjustments", user_id=user_id)
    return jsonify({"message": "Adjustments updated."})


@attendance_bp.route("/api/admin/attendance/reset", methods=["POST"])
@require_admin
def reset_all_attendance():
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            conn.execute("DELETE FROM attendance WHERE admin_id IS NULL")
        else:
            conn.execute("DELETE FROM attendance WHERE admin_id = ?", (admin_id,))
        conn.commit()
    log_event("admin_reset_attendance")
    return jsonify({"message": "Attendance reset."})


@attendance_bp.route("/api/admin/users/<int:user_id>/attendance/reset", methods=["POST"])
@require_admin
def reset_user_attendance(user_id):
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            conn.execute(
                "DELETE FROM attendance WHERE user_id = ? AND admin_id IS NULL",
                (user_id,),
            )
        else:
            conn.execute(
                "DELETE FROM attendance WHERE user_id = ? AND admin_id = ?",
                (user_id, admin_id),
            )
        conn.commit()
    log_event("admin_reset_user_attendance", user_id=user_id)
    return jsonify({"message": "User attendance reset."})
