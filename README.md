# FaceTrack Attendance

<p align="center">
  <img src="screenshots/landing2.png" alt="FaceTrack Landing Page" width="900" />
</p>



Full-stack face attendance system with **Flask + face_recognition** on the backend and **React + Tailwind (Vite)** on the frontend.

FaceTrack Attendance is an end-to-end attendance platform that combines:

- **Face verification** for identity matching  
- **Blink-based liveness detection** to reduce spoofing  
- **Role-based dashboards** (admin + user)  
- **Audit logging + analytics** for traceability  
- **Workspace-based signup** to separate organizations  

The Flask API handles authentication, profile registration, face encoding, attendance logging, analytics, and stores data in SQLite. Users register their face profile, then check in/out by submitting a live image which is matched against stored face encodings. Each attendance event stores a snapshot for auditability.

The project includes **three Vite-powered React apps** (landing, user workspace, admin console), all connected to the same API.

---


## Screenshots

<details>
  <summary><b>Landing Page</b></summary>

  <p align="center">
    <img src="screenshots/landing2.png" width="700" />
    <img src="screenshots/landing3.png" width="700" />
  </p>
</details>

<details>
  <summary><b>Admin Dashboard</b></summary>

  <p align="center">
    <img src="screenshots/admin1.png" width="700" />
    <img src="screenshots/admin2.png" width="700" />
  </p>
</details>

<details>
  <summary><b>User Workspace</b></summary>

  <p align="center">
    <img src="screenshots/user.png" width="700" />
  </p>
</details>



---

## Project Structure

````
backend/           Flask API + SQLite databases + face processing
frontend/          Landing page (links to user + admin portals)
frontend_user/     User attendance workspace
admin-frontend/    Admin console
````



---

## Quick Start (Local Dev)

### 1) Backend (Flask API)

````bash
cd backend
python -m venv .venv
source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
````

The API runs on:

* `http://localhost:5000`

---

### 2) Landing Frontend

````bash
cd frontend
npm install
npm run dev
````

The landing UI runs on:

* `http://localhost:5173`

---

### 3) Admin Frontend

````bash
cd admin-frontend
npm install
npm run dev
````

The admin UI runs on:

* `http://localhost:5174`

---

### 4) User Frontend

````bash
cd frontend_user
npm install
npm run dev
````

The user UI runs on:

* `http://localhost:5175`

---

## Requirements

* **Python 3.9+** (3.10+ recommended)
* **Node.js 18+** recommended
* `face_recognition` requires **dlib**

  * On some systems you may need extra build tools (`cmake`, `gcc`, etc.)

---

## Environment Variables

Create `backend/.env` and set:

````env
# Admin fallback credentials (DEV ONLY)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123

# Face matching tolerance (lower = stricter, higher = more lenient)
FACE_TOLERANCE=0.6

# SMTP (optional: password reset + recovery flows)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-pass
SMTP_FROM=admin@example.com
SMTP_STARTTLS=true
SMTP_DEBUG=false
````

### ⚠️ Security Note

Do **NOT** use default credentials in production.
If using **HTTP Basic Auth**, always run behind **HTTPS**.

---

## Documentation

### Architecture

* Flask API in `backend/`
* SQLite databases:

  * `backend/face_id.db` → attendance + profiles + audit logs
  * `backend/auth.db` → accounts + authentication
* React apps:

  * `frontend/` (landing)
  * `frontend_user/` (user workspace)
  * `admin-frontend/` (admin console)
* Face data stored as:

  * face encodings (numerical vectors)
  * profile images
  * attendance snapshots (per event)

---

### Auth Model

* Admin and user endpoints use **HTTP Basic Auth**
* Admin endpoints accept either:

  * stored admin accounts, or
  * fallback credentials from `ADMIN_USERNAME` / `ADMIN_PASSWORD`

Example Basic Auth:

````bash
curl -u admin:admin123 http://localhost:5000/api/admin/health
````

---

### Workspace Model

* Users belong to an **admin-managed workspace**
* Signup uses a `workspace_code` to link users to the correct workspace
* Admins manage users, jobs, schedules, penalties, and attendance settings

---

### Image Input

Endpoints that accept images support either:

✅ **JSON base64**

````json
{
  "image_base64": "data:image/jpeg;base64,..."
}
````

✅ **multipart/form-data**

* image file field: `image`

---

## API Reference

### Health

* `GET /api/health`
* `GET /api/admin/health`

---

### Auth

* `POST /api/auth/signup` create admin or user account
* `POST /api/auth/signin` authenticate with username or email
* `POST /api/auth/email-hint` show masked recovery email
* `POST /api/auth/forgot` send a reset code to email (SMTP required)
* `POST /api/auth/reset` reset password with code

---

### User Profiles

* `GET /api/user/profile` current profile details
* `PUT /api/user/profile` update name/job
* `PUT /api/user/profile/image` update profile image + face encoding
* `PUT /api/user/password` change password

---

### Face Operations

* `POST /api/register` register a face profile
* `POST /api/verify` verify a face against registered users
* `POST /api/liveness` blink detection from a frame sequence

---

### Attendance

* `POST /api/attendance/checkin` save check-in
* `POST /api/attendance/checkout` save check-out
* `GET /api/attendance/stats` per-user attendance snapshot

Admin analytics:

* `GET /api/admin/attendance/summary` admin analytics
* `GET /api/admin/attendance/daily` daily penalties summary
* `GET /api/admin/users/:id/attendance/summary` user analytics
* `PUT /api/admin/users/:id/attendance/adjustments` manual adjustments
* `POST /api/admin/attendance/reset` clear all attendance
* `POST /api/admin/users/:id/attendance/reset` clear one user attendance

---

### Jobs

* `GET /api/jobs` list jobs for workspace
* `GET /api/admin/jobs` list jobs (admin)
* `POST /api/admin/jobs` create a job
* `DELETE /api/admin/jobs/:id` delete a job
* `GET /api/admin/jobs/summary` jobs with assigned users

---

### Admin

* `GET /api/admin/users` list users
* `PUT /api/admin/users/:id` update user profile, schedule, penalties, image
* `DELETE /api/admin/users/:id` delete user
* `GET /api/admin/audit` audit log stream

---

## Example Requests

### Register (JSON base64)

````bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jordan Lee",
    "password": "secret",
    "image_base64": "data:image/jpeg;base64,..."
  }'
````

---

### Verify (JSON base64)

````bash
curl -X POST http://localhost:5000/api/verify \
  -H "Content-Type: application/json" \
  -d '{
    "image_base64": "data:image/jpeg;base64,..."
  }'
````

---

### Check-in (multipart form)

````bash
curl -X POST http://localhost:5000/api/attendance/checkin \
  -u username:password \
  -F "image=@./selfie.jpg"
````

---

### Liveness (blink frames)

````bash
curl -X POST http://localhost:5000/api/liveness \
  -H "Content-Type: application/json" \
  -d '{
    "frames": [
      "data:image/jpeg;base64,...",
      "data:image/jpeg;base64,..."
    ]
  }'
````

---

## Notes / Limitations

* Face recognition accuracy depends on **lighting, camera quality, and angles**
* Blink-based liveness reduces spoofing but is not a full anti-spoof solution
* SQLite is great for demos/small usage; for production consider PostgreSQL/MySQL
* If `face_recognition` installation fails, install OS build essentials and try again

---

## Contributing

Contributions are welcome! 🎉
If you’d like to improve FaceTrack Attendance (features, bug fixes, UI improvements, documentation), follow the steps below.

### 1) Fork & Clone

````bash
git clone https://github.com/AmenAllahHemdani/FaceTrack-Attendance.git
cd FaceTrack-Attendance
````

### 2) Create a Branch

````bash
git checkout -b feature/<short-name>
# or
git checkout -b fix/<short-name>
````

Examples:

* `feature/add-shift-scheduler`
* `fix/login-validation`

### 3) Install Dependencies

Backend:

````bash
cd backend
python -m venv .venv
source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
````

Frontends:

````bash
cd frontend && npm install
cd ../admin-frontend && npm install
cd ../frontend_user && npm install
````

### 4) Run the Project Locally

Backend:

````bash
cd backend
python app.py
````

Frontends:

````bash
cd frontend && npm run dev
cd admin-frontend && npm run dev
cd frontend_user && npm run dev
````

### 5) Commit Style

````bash
git add .
git commit -m "Add attendance export feature"
````

### 6) Open a Pull Request

````bash
git push origin feature/<short-name>
````

Then open a Pull Request on GitHub including:

✅ What you changed
✅ Why you changed it
✅ Screenshots (if UI changes)
✅ Steps to test

---

## Reporting Issues

If you find a bug or want a feature added, please open a GitHub Issue and include:

* What happened (actual behavior)
* What you expected
* Steps to reproduce
* Screenshots/logs (if relevant)
* Your OS + Node + Python versions

---

## Code of Conduct

Be respectful and constructive.
Harassment, discrimination, or toxic behavior will not be tolerated.

---

### 👨‍💻 Author
Created by **Amen Allah Hemdani** ([@AmenAllahHemdani](https://github.com/AmenAllahHemdani)).
