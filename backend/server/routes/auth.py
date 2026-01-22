import logging
import os
import secrets
import smtplib
import ssl
from datetime import datetime, timedelta
from email.message import EmailMessage

from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash, check_password_hash

from auth_db import (
    create_auth_user,
    create_password_reset,
    get_admin_by_code,
    get_auth_user,
    get_auth_user_by_identifier,
    get_latest_password_reset,
    mark_password_reset_used,
    update_auth_email,
    update_auth_password,
)
from db import seed_jobs_for_admin

auth_bp = Blueprint("auth", __name__)

RESET_CODE_TTL_MINUTES = 15


def _send_reset_email(to_email, username, code):
    host = os.environ.get("SMTP_HOST")
    if not host:
        return False, "Email service is not configured."

    port = int(os.environ.get("SMTP_PORT", "587"))
    user = os.environ.get("SMTP_USER")
    password = os.environ.get("SMTP_PASS")
    sender = os.environ.get("SMTP_FROM") or user
    if not sender:
        return False, "Email sender is not configured."

    msg = EmailMessage()
    msg["Subject"] = "Your Face ID reset code"
    msg["From"] = sender
    msg["To"] = to_email
    msg.set_content(
        "\n".join(
            [
                f"Hello {username},",
                "",
                f"Your password reset code is: {code}",
                f"This code expires in {RESET_CODE_TTL_MINUTES} minutes.",
                "",
                "If you did not request this, please ignore this email.",
            ]
        )
    )

    context = ssl.create_default_context()
    try:
        with smtplib.SMTP(host, port, timeout=10) as server:
            server.ehlo()
            if os.environ.get("SMTP_STARTTLS", "true").lower() in ("1", "true", "yes"):
                server.starttls(context=context)
                server.ehlo()
            if user and password:
                server.login(user, password)
            server.send_message(msg)
    except Exception as exc:
        logging.exception("Failed to send reset email")
        if os.environ.get("SMTP_DEBUG", "").lower() in ("1", "true", "yes"):
            return False, f"Failed to send reset email: {exc}"
        return False, "Failed to send reset email."

    return True, None


def _mask_email(email):
    if not email or "@" not in email:
        return ""
    local, domain = email.split("@", 1)
    local_mask = (local[:1] + "***") if local else "***"
    domain_parts = domain.split(".")
    domain_name = domain_parts[0] if domain_parts else domain
    domain_mask = (domain_name[:1] + "***") if domain_name else "***"
    suffix = "." + ".".join(domain_parts[1:]) if len(domain_parts) > 1 else ""
    return f"{local_mask}@{domain_mask}{suffix}"


@auth_bp.route("/api/auth/signup", methods=["POST"])
def signup():
    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    role = str(payload.get("role", "")).strip().lower()
    workspace_code = str(payload.get("workspace_code", "")).strip()

    if not username or not password or role not in {"admin", "user"}:
        return jsonify({"error": "username, password, and role are required."}), 400
    if not email or "@" not in email:
        return jsonify({"error": "A valid email is required."}), 400

    existing = get_auth_user(username)
    if existing:
        return jsonify({"error": "Username already exists."}), 409

    if role == "admin":
        if not workspace_code:
            return jsonify({"error": "workspace_code is required for admin signup."}), 400
        if get_admin_by_code(workspace_code):
            return jsonify({"error": "workspace_code already in use."}), 409
        password_hash = generate_password_hash(password)
        create_auth_user(username, password_hash, role, email=email, workspace_code=workspace_code)
        admin = get_auth_user(username)
        if admin:
            seed_jobs_for_admin(admin["id"])
        return jsonify(
            {
                "message": "Signup successful.",
                "role": role,
                "username": username,
                "email": email,
                "workspace_code": workspace_code,
            }
        )

    if role == "user":
        if not workspace_code:
            return jsonify({"error": "workspace_code is required for user signup."}), 400
        admin = get_admin_by_code(workspace_code)
        if not admin:
            return jsonify({"error": "Invalid workspace_code."}), 400
        password_hash = generate_password_hash(password)
        create_auth_user(username, password_hash, role, email=email, admin_id=admin["id"])
        return jsonify(
            {
                "message": "Signup successful.",
                "role": role,
                "username": username,
                "email": email,
                "admin_id": admin["id"],
            }
        )

    password_hash = generate_password_hash(password)
    create_auth_user(username, password_hash, role, email=email)
    return jsonify({"message": "Signup successful.", "role": role, "username": username})


@auth_bp.route("/api/auth/signin", methods=["POST"])
def signin():
    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", "")).strip()

    if not username or not password:
        return jsonify({"error": "username/email and password are required."}), 400

    user = get_auth_user_by_identifier(username)
    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid credentials."}), 401

    return jsonify(
        {
            "message": "Signin successful.",
            "role": user["role"],
            "username": user["username"],
            "admin_id": user["admin_id"],
            "workspace_code": user["workspace_code"],
        }
    )


@auth_bp.route("/api/auth/email-hint", methods=["POST"])
def email_hint():
    payload = request.get_json(silent=True) or {}
    identifier = str(payload.get("identifier", "")).strip()
    if not identifier:
        return jsonify({"error": "username or email is required."}), 400

    user = get_auth_user_by_identifier(identifier)
    if not user:
        return jsonify({"error": "Account not found."}), 404

    masked = _mask_email(user["email"]) if user["email"] else ""
    return jsonify({"has_email": bool(user["email"]), "masked_email": masked})


@auth_bp.route("/api/auth/forgot", methods=["POST"])
def forgot_password():
    payload = request.get_json(silent=True) or {}
    identifier = str(payload.get("identifier") or payload.get("username") or "").strip()
    email = str(payload.get("email", "")).strip().lower()

    if not identifier:
        return jsonify({"error": "username or email is required."}), 400

    user = get_auth_user_by_identifier(identifier)
    if not user:
        return jsonify({"error": "Account not found."}), 404

    stored_email = (user["email"] or "").strip().lower()
    if stored_email:
        if email and stored_email != email:
            return jsonify({"error": "Email does not match this account."}), 400
        email = stored_email
    else:
        if not email:
            return jsonify({"error": "Email is required for this account."}), 400
        update_auth_email(user["id"], email)

    code = f"{secrets.randbelow(1000000):06d}"
    code_hash = generate_password_hash(code)
    expires_at = (datetime.utcnow() + timedelta(minutes=RESET_CODE_TTL_MINUTES)).isoformat()
    create_password_reset(user["id"], code_hash, expires_at)

    sent, error = _send_reset_email(email, user["username"], code)
    if not sent:
        return jsonify({"error": error}), 500

    return jsonify({"message": "Reset code sent."})


@auth_bp.route("/api/auth/reset", methods=["POST"])
def reset_password():
    payload = request.get_json(silent=True) or {}
    identifier = str(payload.get("identifier") or payload.get("username") or "").strip()
    code = str(payload.get("code", "")).strip()
    new_password = str(payload.get("new_password", "")).strip()

    if not identifier or not code or not new_password:
        return jsonify({"error": "username/email, code, and new_password are required."}), 400
    if len(new_password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    user = get_auth_user_by_identifier(identifier)
    if not user:
        return jsonify({"error": "Account not found."}), 404

    reset_row = get_latest_password_reset(user["id"])
    if not reset_row:
        return jsonify({"error": "No active reset request found."}), 404

    expires_at = datetime.fromisoformat(reset_row["expires_at"])
    if datetime.utcnow() > expires_at:
        return jsonify({"error": "Reset code expired."}), 400
    if not check_password_hash(reset_row["code_hash"], code):
        return jsonify({"error": "Invalid reset code."}), 400

    update_auth_password(user["id"], generate_password_hash(new_password))
    mark_password_reset_used(reset_row["id"])

    return jsonify({"message": "Password updated."})
