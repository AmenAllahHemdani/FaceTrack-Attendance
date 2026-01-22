from flask import Blueprint, jsonify

from server.security import require_admin

health_bp = Blueprint("health", __name__)


@health_bp.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@health_bp.route("/api/admin/health", methods=["GET"])
@require_admin
def admin_health():
    return jsonify({"status": "ok"})
