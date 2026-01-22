from server.routes.admin import admin_bp
from server.routes.auth import auth_bp
from server.routes.attendance import attendance_bp
from server.routes.health import health_bp
from server.routes.jobs import jobs_bp
from server.routes.liveness import liveness_bp
from server.routes.users import users_bp


def register_blueprints(app):
    app.register_blueprint(health_bp)
    app.register_blueprint(jobs_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(attendance_bp)
    app.register_blueprint(liveness_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
