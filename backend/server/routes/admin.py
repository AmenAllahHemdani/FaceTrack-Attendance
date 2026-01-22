from flask import Blueprint, jsonify, g

from db import get_connection
from server.security import require_admin

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/api/admin/audit", methods=["GET"])
@require_admin
def list_audit():
    admin_id = getattr(g, "admin_id", None)
    with get_connection() as conn:
        if admin_id is None:
            rows = conn.execute(
                """
                SELECT id, event, user_id, detail, created_at FROM audit_logs
                WHERE admin_id IS NULL ORDER BY id DESC
                """
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT id, event, user_id, detail, created_at FROM audit_logs
                WHERE admin_id = ? ORDER BY id DESC
                """,
                (admin_id,),
            ).fetchall()
    return jsonify({"logs": [dict(row) for row in rows]})
