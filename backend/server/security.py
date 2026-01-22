import os
from functools import wraps

from flask import jsonify, request, g
from werkzeug.security import check_password_hash

from auth_db import get_auth_user


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth = request.authorization
        if not auth:
            return (
                jsonify({"error": "Unauthorized."}),
                401,
                {"WWW-Authenticate": "Basic realm=\"Admin\""},
            )
        stored_user = get_auth_user(auth.username)
        if stored_user:
            if stored_user["role"] != "admin" or not check_password_hash(
                stored_user["password_hash"], auth.password
            ):
                return (
                    jsonify({"error": "Unauthorized."}),
                    401,
                    {"WWW-Authenticate": "Basic realm=\"Admin\""},
                )
            g.admin_id = stored_user["id"]
            g.admin_username = stored_user["username"]
            return fn(*args, **kwargs)

        admin_user = os.getenv("ADMIN_USERNAME", "admin")
        admin_pass = os.getenv("ADMIN_PASSWORD", "admin123")
        if auth.username != admin_user or auth.password != admin_pass:
            return (
                jsonify({"error": "Unauthorized."}),
                401,
                {"WWW-Authenticate": "Basic realm=\"Admin\""},
            )
        g.admin_id = None
        g.admin_username = auth.username
        return fn(*args, **kwargs)

    return wrapper


def require_user(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth = request.authorization
        if not auth:
            return (
                jsonify({"error": "Unauthorized."}),
                401,
                {"WWW-Authenticate": "Basic realm=\"User\""},
            )
        stored_user = get_auth_user(auth.username)
        if not stored_user or stored_user["role"] != "user":
            return (
                jsonify({"error": "Unauthorized."}),
                401,
                {"WWW-Authenticate": "Basic realm=\"User\""},
            )
        if not check_password_hash(stored_user["password_hash"], auth.password):
            return (
                jsonify({"error": "Unauthorized."}),
                401,
                {"WWW-Authenticate": "Basic realm=\"User\""},
            )
        if stored_user["admin_id"] is None:
            return jsonify({"error": "User account is missing workspace."}), 400
        g.admin_id = stored_user["admin_id"]
        g.user_id = stored_user["id"]
        g.username = stored_user["username"]
        return fn(*args, **kwargs)

    return wrapper
