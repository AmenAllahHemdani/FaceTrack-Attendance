import base64
from datetime import datetime, time

import cv2
import face_recognition
import numpy as np
from flask import request

from db import get_connection
from flask import g


def decode_image_from_base64(data_url):
    if "," in data_url:
        _, encoded = data_url.split(",", 1)
    else:
        encoded = data_url
    image_bytes = base64.b64decode(encoded)
    file_bytes = np.asarray(bytearray(image_bytes), dtype=np.uint8)
    image = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
    return image, image_bytes


def decode_image_from_file(file_storage):
    file_bytes = file_storage.read()
    image_array = np.frombuffer(file_bytes, dtype=np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)
    return image, file_bytes


def encode_image_bytes(image_bgr):
    if image_bgr is None:
        return None
    success, buffer = cv2.imencode(".jpg", image_bgr)
    if not success:
        return None
    return buffer.tobytes()


def extract_face_encoding(image_bgr):
    if image_bgr is None:
        return None, "Unable to decode image."
    image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    face_locations = face_recognition.face_locations(image_rgb)
    if len(face_locations) == 0:
        return None, "No face detected."
    if len(face_locations) > 1:
        return None, "Multiple faces detected. Use a single face."
    encodings = face_recognition.face_encodings(image_rgb, face_locations)
    if not encodings:
        return None, "Could not extract face encoding."
    return encodings[0], None


def get_image_from_request():
    if request.content_type and request.content_type.startswith("multipart/form-data"):
        if "image" not in request.files:
            return None, "Image file missing."
        image, image_bytes = decode_image_from_file(request.files["image"])
        return (image, image_bytes), None

    payload = request.get_json(silent=True) or {}
    image_base64 = payload.get("image_base64")
    if not image_base64:
        return None, "image_base64 is required."
    image, image_bytes = decode_image_from_base64(image_base64)
    return (image, image_bytes), None


def get_optional_image_from_request():
    if request.content_type and request.content_type.startswith("multipart/form-data"):
        if "image" not in request.files:
            return None
        image, image_bytes = decode_image_from_file(request.files["image"])
        return (image, image_bytes)

    payload = request.get_json(silent=True) or {}
    image_base64 = payload.get("image_base64")
    if not image_base64:
        return None
    image, image_bytes = decode_image_from_base64(image_base64)
    return (image, image_bytes)


def log_event(event, user_id=None, detail=None):
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        conn.execute(
            "INSERT INTO audit_logs (event, user_id, admin_id, detail, created_at) VALUES (?, ?, ?, ?, ?)",
            (event, user_id, admin_id, detail, datetime.utcnow().isoformat()),
        )
        conn.commit()


def eye_aspect_ratio(eye_points):
    if len(eye_points) < 6:
        return None
    p2p6 = np.linalg.norm(np.array(eye_points[1]) - np.array(eye_points[5]))
    p3p5 = np.linalg.norm(np.array(eye_points[2]) - np.array(eye_points[4]))
    p1p4 = np.linalg.norm(np.array(eye_points[0]) - np.array(eye_points[3]))
    if p1p4 == 0:
        return None
    return (p2p6 + p3p5) / (2.0 * p1p4)


def analyze_blink(frames, ear_threshold=0.21):
    ear_values = []
    for frame in frames:
        encoding, error = extract_face_encoding(frame)
        if error:
            ear_values.append(None)
            continue
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        landmarks = face_recognition.face_landmarks(rgb)
        if not landmarks:
            ear_values.append(None)
            continue
        eyes = landmarks[0]
        left_ear = eye_aspect_ratio(eyes.get("left_eye", []))
        right_ear = eye_aspect_ratio(eyes.get("right_eye", []))
        if left_ear is None or right_ear is None:
            ear_values.append(None)
            continue
        ear_values.append((left_ear + right_ear) / 2.0)

    valid = [ear for ear in ear_values if ear is not None]
    if len(valid) < 2:
        return False, ear_values
    min_ear = min(valid)
    max_ear = max(valid)
    blink_detected = min_ear < ear_threshold and max_ear > ear_threshold
    return blink_detected, ear_values


def get_attendance_settings():
    with get_connection() as conn:
        row = conn.execute(
            "SELECT grace_minutes, penalty_per_minute, early_penalty_per_minute FROM attendance_settings WHERE id = 1"
        ).fetchone()
    return {
        "grace_minutes": row["grace_minutes"] if row else 5,
        "penalty_per_minute": row["penalty_per_minute"] if row else 1.0,
        "early_penalty_per_minute": row["early_penalty_per_minute"] if row else 1.0,
    }


def parse_schedule_time(value):
    if not value:
        return None
    parts = value.split(":")
    if len(parts) != 2:
        return None
    return time(int(parts[0]), int(parts[1]))


def compute_user_attendance(records, schedule_start, schedule_end, settings, overrides=None):
    grouped = {}
    for record in records:
        timestamp = datetime.fromisoformat(record["created_at"])
        if timestamp.weekday() >= 5:
            continue
        event_type = record["event_type"]
        if event_type not in ("checkin", "checkout"):
            continue
        date_key = timestamp.date().isoformat()
        grouped.setdefault(date_key, {"checkin": [], "checkout": []})
        grouped[date_key][event_type].append(timestamp)

    total_late = 0
    total_overtime = 0
    total_early_leave = 0
    total_penalty = 0.0
    daily = []

    penalty_per_minute = settings["penalty_per_minute"]
    early_penalty_per_minute = settings["early_penalty_per_minute"]
    if overrides:
        if overrides.get("penalty_per_minute") is not None:
            penalty_per_minute = overrides["penalty_per_minute"]
        if overrides.get("early_penalty_per_minute") is not None:
            early_penalty_per_minute = overrides["early_penalty_per_minute"]

    for date_key, events in sorted(grouped.items()):
        checkin = min(events["checkin"]) if events["checkin"] else None
        checkout = max(events["checkout"]) if events["checkout"] else None
        late_minutes = 0
        overtime_minutes = 0
        early_leave_minutes = 0

        if checkin and schedule_start:
            scheduled = datetime.combine(checkin.date(), schedule_start)
            diff_minutes = int((checkin - scheduled).total_seconds() / 60)
            late_minutes = max(0, diff_minutes - settings["grace_minutes"])
        if checkout and schedule_end:
            scheduled = datetime.combine(checkout.date(), schedule_end)
            overtime_minutes = max(0, int((checkout - scheduled).total_seconds() / 60))
            early_leave_minutes = max(0, int((scheduled - checkout).total_seconds() / 60))

        penalty = (late_minutes * penalty_per_minute) + (early_leave_minutes * early_penalty_per_minute)
        total_late += late_minutes
        total_overtime += overtime_minutes
        total_early_leave += early_leave_minutes
        total_penalty += penalty

        daily.append(
            {
                "date": date_key,
                "checkin_at": checkin.isoformat() if checkin else None,
                "checkout_at": checkout.isoformat() if checkout else None,
                "late_minutes": late_minutes,
                "overtime_minutes": overtime_minutes,
                "early_leave_minutes": early_leave_minutes,
                "penalty": round(penalty, 2),
            }
        )

    return {
        "total_late_minutes": total_late,
        "total_overtime_minutes": total_overtime,
        "total_early_leave_minutes": total_early_leave,
        "total_penalty": round(total_penalty, 2),
        "daily": daily,
    }
