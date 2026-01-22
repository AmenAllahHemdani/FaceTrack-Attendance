import base64
import os
import pickle
from datetime import datetime

import face_recognition
import numpy as np
from flask import Blueprint, jsonify, request, g
from werkzeug.security import check_password_hash, generate_password_hash

from auth_db import get_auth_user, update_auth_password
from db import get_connection
from server.security import require_admin, require_user
from server.utils import (
    encode_image_bytes,
    extract_face_encoding,
    get_image_from_request,
    get_optional_image_from_request,
    log_event,
)

users_bp = Blueprint("users", __name__)


@users_bp.route("/api/admin/users", methods=["GET"])
@require_admin
def admin_list_users():
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            rows = conn.execute(
                """
                SELECT id, name, job, status, schedule_start, schedule_end,
                       penalty_per_minute, early_penalty_per_minute, image, created_at
                FROM users WHERE admin_id IS NULL ORDER BY id DESC
                """
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT id, name, job, status, schedule_start, schedule_end,
                       penalty_per_minute, early_penalty_per_minute, image, created_at
                FROM users WHERE admin_id = ? ORDER BY id DESC
                """,
                (admin_id,),
            ).fetchall()
    users = []
    for row in rows:
        image_data = None
        if row["image"]:
            image_data = f"data:image/jpeg;base64,{base64.b64encode(row['image']).decode('utf-8')}"
        users.append(
            {
                "id": row["id"],
                "name": row["name"],
                "job": row["job"],
                "status": row["status"] or "active",
                "schedule_start": row["schedule_start"],
                "schedule_end": row["schedule_end"],
                "penalty_per_minute": row["penalty_per_minute"],
                "early_penalty_per_minute": row["early_penalty_per_minute"],
                "image_base64": image_data,
                "created_at": row["created_at"],
            }
        )
    return jsonify({"users": users})


@users_bp.route("/api/admin/users/<int:user_id>", methods=["DELETE"])
@require_admin
def delete_user(user_id):
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            cur = conn.execute(
                "DELETE FROM users WHERE id = ? AND admin_id IS NULL", (user_id,)
            )
        else:
            cur = conn.execute(
                "DELETE FROM users WHERE id = ? AND admin_id = ?",
                (user_id, admin_id),
            )
        conn.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "User not found."}), 404
    log_event("admin_delete_user", user_id=user_id)
    return jsonify({"message": "User deleted."})


@users_bp.route("/api/admin/users/<int:user_id>", methods=["PUT"])
@require_admin
def update_user(user_id):
    admin_id = getattr(g, "admin_id", None)
    image = get_optional_image_from_request()
    payload = request.form if request.form else request.get_json(silent=True) or {}
    name = payload.get("name")
    job = payload.get("job")
    status = payload.get("status")
    password = payload.get("password")
    schedule_start = payload.get("schedule_start")
    schedule_end = payload.get("schedule_end")
    penalty_per_minute = payload.get("penalty_per_minute")
    early_penalty_per_minute = payload.get("early_penalty_per_minute")
    image_bytes = None

    if image and image[0] is not None:
        image_bytes = image[1] or encode_image_bytes(image[0])

    if not any([name, job, status, password, schedule_start, schedule_end, penalty_per_minute, early_penalty_per_minute, image_bytes]):
        return jsonify({"error": "No updates provided."}), 400

    fields = []
    values = []
    if name:
        fields.append("name = ?")
        values.append(name)
    if job is not None:
        fields.append("job = ?")
        values.append(job)
    if status:
        fields.append("status = ?")
        values.append(status)
    if password:
        fields.append("password_hash = ?")
        values.append(generate_password_hash(password))
    if schedule_start:
        fields.append("schedule_start = ?")
        values.append(schedule_start)
    if schedule_end:
        fields.append("schedule_end = ?")
        values.append(schedule_end)
    if penalty_per_minute is not None:
        fields.append("penalty_per_minute = ?")
        values.append(float(penalty_per_minute))
    if early_penalty_per_minute is not None:
        fields.append("early_penalty_per_minute = ?")
        values.append(float(early_penalty_per_minute))
    if image_bytes:
        fields.append("image = ?")
        values.append(image_bytes)

    values.append(user_id)

    with get_connection() as conn:
        if admin_id is None:
            cur = conn.execute(
                f"UPDATE users SET {', '.join(fields)} WHERE id = ? AND admin_id IS NULL",
                values,
            )
        else:
            values.append(admin_id)
            cur = conn.execute(
                f"UPDATE users SET {', '.join(fields)} WHERE id = ? AND admin_id = ?",
                values,
            )
        conn.commit()

    if cur.rowcount == 0:
        return jsonify({"error": "User not found."}), 404

    log_event("admin_update_user", user_id=user_id, detail="profile updated")
    return jsonify({"message": "User updated."})


@users_bp.route("/api/register", methods=["POST"])
@require_user
def register():
    image, error = get_image_from_request()
    if error:
        return jsonify({"error": error}), 400

    payload = request.form if request.form else request.get_json(silent=True) or {}
    name = payload.get("name")
    job = payload.get("job")
    password = payload.get("password")
    schedule_start = payload.get("schedule_start") or "09:00"
    schedule_end = payload.get("schedule_end") or "17:00"
    if not name:
        return jsonify({"error": "name is required."}), 400

    admin_id = getattr(g, "admin_id", None)
    auth_user_id = getattr(g, "user_id", None)
    auth_username = getattr(g, "username", None)
    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE auth_user_id = ? OR auth_username = ?",
            (auth_user_id, auth_username),
        ).fetchone()
        if existing:
            return jsonify({"error": "Profile already registered."}), 409

    image_bgr, image_bytes = image
    encoding, error = extract_face_encoding(image_bgr)
    if error:
        return jsonify({"error": error}), 400

    encoding_blob = pickle.dumps(encoding)
    created_at = datetime.now().isoformat()
    stored_image = image_bytes or encode_image_bytes(image_bgr)
    password_hash = generate_password_hash(password) if password else None
    status = "active"

    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO users (name, password_hash, admin_id, auth_user_id, auth_username, status,
                               schedule_start, schedule_end, job, image, encoding, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                name,
                password_hash,
                admin_id,
                auth_user_id,
                auth_username,
                status,
                schedule_start,
                schedule_end,
                job,
                stored_image,
                encoding_blob,
                created_at,
            ),
        )
        conn.commit()

    log_event("user_register", detail=f"name={name}")
    return jsonify({"message": "User registered.", "name": name})


@users_bp.route("/api/verify", methods=["POST"])
@require_user
def verify():
    image, error = get_image_from_request()
    if error:
        return jsonify({"error": error}), 400

    image_bgr, _ = image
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
        return jsonify({"error": "No active users available for matching."}), 400

    known_encodings = []
    metadata = []
    for row in rows:
        known_encodings.append(pickle.loads(row["encoding"]))
        metadata.append({"id": row["id"], "name": row["name"]})

    distances = face_recognition.face_distance(known_encodings, encoding)
    best_index = int(np.argmin(distances))
    best_distance = float(distances[best_index])

    tolerance = float(os.getenv("FACE_TOLERANCE", "0.6"))
    is_match = best_distance <= tolerance
    confidence = max(0.0, (1.0 - best_distance))

    response = {
        "match": is_match,
        "confidence": round(confidence * 100, 2),
        "distance": round(best_distance, 4),
    }

    if is_match:
        response["user"] = metadata[best_index]

    log_event(
        "user_verify",
        user_id=metadata[best_index]["id"] if is_match else None,
        detail=f"match={is_match},distance={best_distance:.4f}",
    )
    return jsonify(response)


@users_bp.route("/api/login", methods=["POST"])
def login():
    payload = request.get_json(silent=True) or {}
    name = payload.get("name")
    password = payload.get("password")
    if not name or not password:
        return jsonify({"error": "name and password are required."}), 400

    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, name, password_hash FROM users WHERE name = ?",
            (name,),
        ).fetchone()

    if not row or not row["password_hash"]:
        return jsonify({"error": "Invalid credentials."}), 401
    if not check_password_hash(row["password_hash"], password):
        return jsonify({"error": "Invalid credentials."}), 401

    return jsonify({"message": "Login successful.", "user": {"id": row["id"], "name": row["name"]}})


@users_bp.route("/api/user/profile", methods=["GET"])
@require_user
def get_profile():
    auth_user_id = getattr(g, "user_id", None)
    auth_username = getattr(g, "username", None)
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT id, name, job, image, created_at FROM users
            WHERE auth_user_id = ? OR auth_username = ?
            """,
            (auth_user_id, auth_username),
        ).fetchone()
    if not row:
        return jsonify({"registered": False, "profile": None})
    image_data = None
    if row["image"]:
        image_data = f"data:image/jpeg;base64,{base64.b64encode(row['image']).decode('utf-8')}"
    return jsonify(
        {
            "registered": True,
            "profile": {
                "id": row["id"],
                "name": row["name"],
                "job": row["job"],
                "image_base64": image_data,
                "created_at": row["created_at"],
            },
        }
    )


@users_bp.route("/api/user/profile/image", methods=["PUT"])
@require_user
def update_profile_image():
    image, error = get_image_from_request()
    if error:
        return jsonify({"error": error}), 400

    image_bgr, image_bytes = image
    encoding, error = extract_face_encoding(image_bgr)
    if error:
        return jsonify({"error": error}), 400

    stored_image = image_bytes or encode_image_bytes(image_bgr)
    encoding_blob = pickle.dumps(encoding)
    auth_user_id = getattr(g, "user_id", None)
    auth_username = getattr(g, "username", None)
    with get_connection() as conn:
        cur = conn.execute(
            """
            UPDATE users SET image = ?, encoding = ?
            WHERE auth_user_id = ? OR auth_username = ?
            """,
            (stored_image, encoding_blob, auth_user_id, auth_username),
        )
        conn.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Profile not found."}), 404
    log_event("user_update_image", detail=f"username={auth_username}")
    return jsonify({"message": "Profile image updated."})


@users_bp.route("/api/user/profile", methods=["PUT"])
@require_user
def update_profile():
    payload = request.get_json(silent=True) or {}
    name = payload.get("name")
    job = payload.get("job")
    if name is None and job is None:
        return jsonify({"error": "No updates provided."}), 400

    auth_user_id = getattr(g, "user_id", None)
    auth_username = getattr(g, "username", None)
    admin_id = getattr(g, "admin_id", None)

    if job is not None:
        with get_connection() as conn:
            if admin_id is None:
                exists = conn.execute(
                    "SELECT id FROM jobs WHERE name = ? AND admin_id IS NULL",
                    (job,),
                ).fetchone()
            else:
                exists = conn.execute(
                    "SELECT id FROM jobs WHERE name = ? AND admin_id = ?",
                    (job, admin_id),
                ).fetchone()
        if not exists and job != "":
            return jsonify({"error": "Job not found."}), 400

    fields = []
    values = []
    if name is not None:
        fields.append("name = ?")
        values.append(name)
    if job is not None:
        fields.append("job = ?")
        values.append(job or None)
    if not fields:
        return jsonify({"error": "No updates provided."}), 400

    values.extend([auth_user_id, auth_username])
    with get_connection() as conn:
        cur = conn.execute(
            f"UPDATE users SET {', '.join(fields)} WHERE auth_user_id = ? OR auth_username = ?",
            values,
        )
        conn.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Profile not found."}), 404

    log_event("user_update_profile", detail=f"username={auth_username}")
    return jsonify({"message": "Profile updated."})


@users_bp.route("/api/user/password", methods=["PUT"])
@require_user
def update_password():
    payload = request.get_json(silent=True) or {}
    current_password = str(payload.get("current_password", "")).strip()
    new_password = str(payload.get("new_password", "")).strip()
    if not current_password or not new_password:
        return jsonify({"error": "current_password and new_password are required."}), 400

    auth_user_id = getattr(g, "user_id", None)
    auth_username = getattr(g, "username", None)
    auth_user = get_auth_user(auth_username)
    if not auth_user or auth_user["id"] != auth_user_id:
        return jsonify({"error": "Account not found."}), 404
    if not check_password_hash(auth_user["password_hash"], current_password):
        return jsonify({"error": "Current password is incorrect."}), 401

    update_auth_password(auth_user_id, generate_password_hash(new_password))
    log_event("user_update_password", detail=f"username={auth_username}")
    return jsonify({"message": "Password updated."})
