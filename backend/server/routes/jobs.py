import base64

from flask import Blueprint, jsonify, request, g

from db import get_connection
from server.security import require_admin, require_user
from server.utils import log_event

jobs_bp = Blueprint("jobs", __name__)


@jobs_bp.route("/api/jobs", methods=["GET"])
@require_user
def list_jobs():
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            rows = conn.execute(
                "SELECT id, name FROM jobs WHERE admin_id IS NULL ORDER BY name ASC"
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, name FROM jobs WHERE admin_id = ? ORDER BY name ASC",
                (admin_id,),
            ).fetchall()
    return jsonify({"jobs": [dict(row) for row in rows]})


@jobs_bp.route("/api/admin/jobs", methods=["GET"])
@require_admin
def admin_list_jobs():
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            rows = conn.execute(
                "SELECT id, name FROM jobs WHERE admin_id IS NULL ORDER BY name ASC"
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, name FROM jobs WHERE admin_id = ? ORDER BY name ASC",
                (admin_id,),
            ).fetchall()
    return jsonify({"jobs": [dict(row) for row in rows]})


@jobs_bp.route("/api/admin/jobs", methods=["POST"])
@require_admin
def admin_create_job():
    admin_id = getattr(g, "admin_id", None)
    payload = request.get_json(silent=True) or {}
    name = (payload.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Job name is required."}), 400
    with get_connection() as conn:
        try:
            conn.execute(
                "INSERT INTO jobs (name, admin_id) VALUES (?, ?)",
                (name, admin_id),
            )
            conn.commit()
        except Exception:
            return jsonify({"error": "Job already exists."}), 400
    log_event("admin_create_job", detail=f"name={name}")
    return jsonify({"message": "Job created.", "name": name})


@jobs_bp.route("/api/admin/jobs/<int:job_id>", methods=["DELETE"])
@require_admin
def admin_delete_job(job_id):
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            cur = conn.execute(
                "DELETE FROM jobs WHERE id = ? AND admin_id IS NULL",
                (job_id,),
            )
        else:
            cur = conn.execute(
                "DELETE FROM jobs WHERE id = ? AND admin_id = ?",
                (job_id, admin_id),
            )
        conn.commit()
    if cur.rowcount == 0:
        return jsonify({"error": "Job not found."}), 404
    log_event("admin_delete_job", detail=f"id={job_id}")
    return jsonify({"message": "Job deleted."})


@jobs_bp.route("/api/admin/jobs/summary", methods=["GET"])
@require_admin
def admin_jobs_summary():
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            jobs = conn.execute(
                "SELECT id, name FROM jobs WHERE admin_id IS NULL ORDER BY name ASC"
            ).fetchall()
            users = conn.execute(
                "SELECT id, name, job, image FROM users WHERE admin_id IS NULL ORDER BY name ASC"
            ).fetchall()
        else:
            jobs = conn.execute(
                "SELECT id, name FROM jobs WHERE admin_id = ? ORDER BY name ASC",
                (admin_id,),
            ).fetchall()
            users = conn.execute(
                "SELECT id, name, job, image FROM users WHERE admin_id = ? ORDER BY name ASC",
                (admin_id,),
            ).fetchall()

    employees_by_job = {job["name"]: [] for job in jobs}
    for user in users:
        if not user["job"]:
            continue
        image_data = None
        if user["image"]:
            image_data = f"data:image/jpeg;base64,{base64.b64encode(user['image']).decode('utf-8')}"
        employees_by_job.setdefault(user["job"], []).append(
            {
                "id": user["id"],
                "name": user["name"],
                "image_base64": image_data,
            }
        )

    summary = []
    for job in jobs:
        employees = employees_by_job.get(job["name"], [])
        summary.append(
            {
                "id": job["id"],
                "name": job["name"],
                "count": len(employees),
                "employees": employees,
            }
        )

    return jsonify({"jobs": summary})
