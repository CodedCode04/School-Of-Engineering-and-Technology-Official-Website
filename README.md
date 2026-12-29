# School of Engineering and Technology (SoET) — Official Website

Full-stack MERN web application for the **School of Engineering & Technology, Samrat Vikramaditya Vishwavidyalaya, Ujjain**.

## License

This project is intended to use the MIT License. Replace the copyright-holder
placeholder in `LICENSE` with the rights holder authorized to publish this
project before making the repository public.

---

## 🏗️ Architecture

| Layer | Stack |
|-------|-------|
| Frontend | React 18 + Vite + React Router v7 |
| Backend API | Node.js 20 + Express 5 + Socket.IO 4 |
| Database | MongoDB (Mongoose ODM) |
| Real-time | Socket.IO (WebSocket) |
| Auth | JWT (Bearer token / cookie) |
| File Storage | Multer (local) / Cloudflare R2 (production) |
| Security | Helmet, CORS, express-rate-limit, Zod validation |

### Monorepo Structure

```
School-Of-Engineering-and-Technology-Official-Website/
├── soet-api/              # Express REST API + Socket.IO
│   ├── src/
│   │   ├── app.js          # Express app (middleware stack)
│   │   ├── server.js       # HTTP server + Socket.IO init
│   │   ├── socket.js       # Socket.IO event handlers
│   │   ├── config/
│   │   │   ├── cors.js     # CORS whitelist
│   │   │   └── db.js       # MongoDB connection
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/     # auth.js, upload.js, validate.js, turnstile.js
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routers
│   │   └── utils/          # validators.js, audit.js, r2.service.js
│   ├── uploads/            # Local file storage (dev only)
│   └── package.json
│
├── soet-client/           # React + Vite SPA
│   ├── src/
│   │   ├── context/        # AuthContext, NotificationContext
│   │   ├── components/     # Layout, ProtectedRoute, NotificationBell, etc.
│   │   ├── pages/          # All route-level components
│   │   └── styles/         # Global CSS
│   └── package.json
│
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js ≥ 20
- MongoDB (local or Atlas)
- (Optional) Cloudflare R2 bucket + Turnstile keys for full production parity

### 1. Backend API

```bash
cd soet-api
npm ci
cp .env.example .env     # fill in your values
npm run dev              # starts on http://localhost:5000
```

For local development, run MongoDB on this machine. Seed scripts refuse to
connect to remote databases and never run in production. `npm run seed` creates
approved branches only; optional test accounts require a private
`SEED_TEST_PASSWORD` of at least 12 characters in your local `.env`.

Before a production release, configure the secrets in Render and run:

```bash
npm run validate:production
```

This check requires a real MongoDB URI, a unique production JWT secret, exact
HTTPS client origins, and the active Cloudinary/Supabase configuration. The
local development `.env` is intentionally allowed to use development-only
settings and is not a production deployment configuration.

To securely provision the production Admin and TPO accounts, set
`PROVISION_ADMIN_EMAIL`, `PROVISION_ADMIN_PASSWORD`,
`PROVISION_TPO_EMAIL`, and
`PROVISION_TPO_PASSWORD` in a private environment, then run:

```bash
npm run provision:production-roles
```

The command does not create fixed HOD, student, teacher, or alumni accounts.
Those roles must be created through the normal registration and administrative
approval flow.

### 2. Frontend (React)

```bash
cd soet-client
npm ci
cp .env.example .env     # set VITE_API_BASE_URL
npm run dev              # starts on http://localhost:5173
```

---

## 🔐 Environment Variables

### `soet-api/.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default `5000`) |
| `NODE_ENV` | No | Set to `development` locally; production is set by the deployment host |
| `MONGODB_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Secret for signing JWTs (min 32 chars) |
| `CLIENT_ORIGINS` | **Yes** | Comma-separated allowed frontend origins |
| `CLOUDINARY_CLOUD_NAME` | **Yes** | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | **Yes** | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | **Yes** | Cloudinary API secret |
| `SUPABASE_URL` | **Yes** | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | Server-only Supabase service-role key |
| `SUPABASE_BUCKET` | **Yes** | Public Supabase Storage bucket |
| `TURNSTILE_SECRET_KEY` | No | Turnstile secret key (form bot protection) |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Public OAuth web client ID; compatibility fallback is `VITE_GOOGLE_CLIENT_ID` |
| `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_BASE_URL` | If using R2 | Cloudflare R2 storage settings; credentials must remain server-side |
| `PRESIGN_EXPIRES_SECONDS` | No | Presigned upload/download URL lifetime (default `300`) |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Local seed only | Optional local administrator seed; password must be at least 12 characters |
| `SEED_TEST_PASSWORD` | Local seed only | Optional local test-account password; password must be at least 12 characters |
| `PROVISION_ADMIN_EMAIL`, `PROVISION_ADMIN_PASSWORD`, `PROVISION_TPO_EMAIL`, `PROVISION_TPO_PASSWORD` | Production provisioning only | Private credentials used only by `npm run provision:production-roles` |

### `soet-client/.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | **Yes in production** | Backend base URL (default `http://localhost:5000`) |
| `VITE_TURNSTILE_SITE_KEY` | No | Cloudflare Turnstile site key |
| `VITE_GOOGLE_CLIENT_ID` | Required for student and alumni Google sign-in | Same Google OAuth web client ID as `GOOGLE_CLIENT_ID` |

All `VITE_*` values are public and embedded in the frontend build. Never put
passwords, API secrets, service-role keys, or OAuth client secrets in the client
environment.

Create a Google OAuth 2.0 Web application client and add each frontend origin
(for example, `http://localhost:5173`, `https://soet.ac.in`, and
`https://www.soet.ac.in`) to its authorized JavaScript origins. Set the same
client ID in the frontend and API environments.
Google sign-in is available only to students and alumni. Existing accounts can
sign in directly; new users are sent to student or alumni registration with a
short-lived server-signed registration ticket and choose a branch before the
account is created. Faculty and HOD continue to use portal credentials.

---

## 🌱 Seed & Test Data

```bash
# Seed 30 fake verified students (for TPO dashboard testing)
cd soet-api
node src/seeds/students.seed.js

# Or create an admin directly in MongoDB:
db.users.insertOne({
  name: "Admin",
  email: "admin@soet.ac.in",
  password: "<bcrypt-hash>",
  role: "admin",
  status: "approved"
})
```

---

## 📡 API Reference

All routes are prefixed with `/api`. Authenticated routes require:
```
Authorization: Bearer <jwt_token>
```

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | Public | Register (student/hod/teacher/alumni) |
| POST | `/auth/login` | Public | Login → returns JWT |
| POST | `/auth/google` | Public | Verify Google ID token; sign in student or alumni, or issue registration ticket |
| POST | `/auth/google/register` | Public | Create student or alumni account (pending approval) from a verified Google registration ticket and the full profile details |
| GET | `/verify/:code` | Public | Check a student ID card from its QR code (no phone, email or father's name) |
| POST | `/auth/confirm-email` | Public | Confirm an email address with the emailed token |
| POST | `/auth/resend-confirmation` | Email + password | Send the confirmation link again |
| POST | `/auth/logout` | Public | End the session; its token stops working |
| POST | `/auth/password` | 🔐 Any | Change password (confirm with the old password or Google) |
| GET | `/auth/me` | 🔐 Any | Get own user object |

### Admin
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/admin/users` | 🔐 Admin | List all users (filter by role/status) |
| PUT | `/admin/users/:id/status` | 🔐 Admin | Approve / reject / block user |
| PUT | `/admin/users/:id/chat-block` | 🔐 Admin | Block/unblock user from chat |
| POST | `/admin/users/:id/reset-password` | 🔐 Admin | Create a temporary password |
| DELETE | `/admin/users/:id` | 🔐 Admin | Delete user |
| POST | `/admin/users/tpo` | 🔐 Admin | Create a TPO account |
| GET | `/admin/enquiries` | 🔐 Admin | View contact form submissions |

### Branches
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/branches` | Public | List all branches |
| POST | `/admin/branches` | 🔐 Admin | Create branch |
| PUT | `/admin/branches/:id` | 🔐 Admin | Update branch |
| DELETE | `/admin/branches/:id` | 🔐 Admin | Delete branch |

### Syllabus
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/syllabus` | 🔐 All | Get syllabus (filtered by own branch for students/teachers) |
| POST | `/syllabus` | 🔐 Admin, HOD | Upload syllabus PDF |
| PUT | `/syllabus/:id` | 🔐 Admin, HOD | Update syllabus |
| DELETE | `/syllabus/:id` | 🔐 Admin, HOD | Delete syllabus |

### Announcements
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/announcements` | Public | Get published announcements |
| POST | `/announcements` | 🔐 Admin, HOD, TPO | Create announcement |
| PUT | `/announcements/:id` | 🔐 Admin, HOD, TPO | Edit announcement |
| DELETE | `/announcements/:id` | 🔐 Admin, HOD | Delete announcement |
| PUT | `/announcements/:id/pin` | 🔐 Admin, HOD | Toggle pin |

### Student
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/student/profile` | 🔐 Student (approved) | Get own profile |
| POST | `/student/profile` | 🔐 Student (approved) | Submit profile |
| GET | `/student/portfolio` | 🔐 Student (approved) | Get portfolio data |
| POST | `/student/portfolio/academics` | 🔐 Student | Add academic record |
| POST | `/student/portfolio/achievements` | 🔐 Student | Add achievement |

### Staff (Admin + HOD)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/staff/students/pending` | 🔐 Admin, HOD | List pending students |
| GET | `/staff/students/verified` | 🔐 Admin, HOD | List verified students |
| PUT | `/staff/students/:id/verify` | 🔐 Admin, HOD | Verify a student |
| PUT | `/staff/students/bulk-verify` | 🔐 Admin, HOD | Bulk verify students |

### TPO
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/tpo/students` | 🔐 TPO, Admin, HOD | Paginated/filtered student list |
| GET | `/tpo/students/:userId` | 🔐 TPO, Admin, HOD (own branch) | Full student detail |
| PUT | `/tpo/students/:userId/placement` | 🔐 TPO, Admin, HOD (own branch) | Confirm the placement a student entered |
| PUT | `/tpo/students/:userId/academics/:recordId` | 🔐 TPO, Admin, HOD (own branch) | Confirm a semester result |

### Alumni
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/alumni/profile` | 🔐 Alumni | Get own alumni profile |
| POST | `/alumni/profile` | 🔐 Alumni | Submit/update profile |
| GET | `/alumni/directory` | 🔐 All | Alumni directory (approved only) |
| GET | `/alumni/jobs` | 🔐 All | Job referrals |
| POST | `/alumni/jobs` | 🔐 Alumni (approved), TPO, Admin | Post job referral |
| DELETE | `/alumni/jobs/:id` | 🔐 Author or Admin | Delete job referral |
| GET | `/alumni/mentorship` | 🔐 Student, Alumni | Mentorship requests |
| POST | `/alumni/mentorship` | 🔐 Student (approved) | Send mentorship request |
| PUT | `/alumni/mentorship/:id` | 🔐 Alumni (approved) | Accept/decline request |
| GET | `/alumni/stories` | Public | Published success stories |
| POST | `/alumni/stories` | 🔐 Alumni (approved) | Submit success story |
| PUT | `/alumni/stories/:id/status` | 🔐 Admin | Approve/reject story |

### Notifications
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/notifications` | 🔐 Any | Get own notifications |
| PUT | `/notifications/:id/read` | 🔐 Any | Mark as read |
| POST | `/notifications/send` | 🔐 Admin, HOD, TPO | Send a notification |

### Chat
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/chat/rooms` | 🔐 Any | List accessible chat rooms |
| GET | `/chat/rooms/:roomId/messages` | 🔐 Any | Message history (paginated) |
| DELETE | `/chat/messages/:messageId` | 🔐 Owner or Admin | Delete a message |
| POST | `/chat/upload` | 🔐 Any | Upload file attachment |

### Audit Logs
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/audit-logs` | 🔐 Admin | Get audit logs (filter by actor/action/date) |

### Misc
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/enquiries` | Public + Turnstile | Contact form submission |
| POST | `/newsletter` | Public + Turnstile | Newsletter subscription |
| GET | `/health` | Public | Server health check |

---

## 🔑 Role–Permission Matrix

| Feature | Student | Teacher | HOD | Admin | TPO | Alumni |
|---------|:-------:|:-------:|:---:|:-----:|:---:|:------:|
| View public pages | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Register / Login | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Complete own profile | ✅ | – | – | – | – | ✅ |
| View own branch syllabus | ✅ | ✅ | – | – | – | – |
| View all syllabus | – | – | ✅ | ✅ | – | – |
| Upload / edit syllabus | – | – | ✅ | ✅ | – | – |
| View announcements | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create announcement | – | – | ✅ | ✅ | ✅ (placement only) | – |
| Verify students | – | – | ✅ | ✅ | – | – |
| View student list (TPO style) | – | – | ✅ | ✅ | ✅ | – |
| Export student data (xlsx/csv) | – | – | – | – | ✅ | – |
| Manage users | – | – | – | ✅ | – | – |
| Create TPO account | – | – | – | ✅ | – | – |
| View audit logs | – | – | – | ✅ | – | – |
| Post job referrals | – | – | – | – | – | ✅ |
| View job referrals | ✅ | – | – | – | ✅ | ✅ |
| Send mentorship request | ✅ | – | – | – | – | – |
| Accept mentorship request | – | – | – | – | – | ✅ |
| View alumni directory | ✅ | – | ✅ | ✅ | ✅ | ✅ |
| Submit success story | – | – | – | – | – | ✅ |
| Approve success story | – | – | – | ✅ | – | – |
| Send notifications | – | – | ✅ | ✅ | ✅ | – |
| Chat (own eligible rooms) | ✅ | ✅ | ✅ | ✅ | – | ✅ |
| Delete any chat message | – | – | – | ✅ | – | – |
| Block user from chat | – | – | – | ✅ | – | – |
| Chat moderation page | – | – | – | ✅ | – | – |

---

## 💬 Chat Room Access

| Room Type | Student | Teacher | HOD | Admin | TPO | Alumni |
|-----------|:-------:|:-------:|:---:|:-----:|:---:|:------:|
| Branch Room (own) | ✅ (verified) | ✅ (own branch) | ✅ (all) | ✅ (all) | – | – |
| Branch Room (other) | ❌ | ❌ (other branch) | ✅ | ✅ | – | – |
| Teachers Group | – | ✅ | ✅ | ✅ | – | – |
| HOD Group | – | – | ✅ | ✅ | – | – |
| Administrative Group | – | – | ✅ | ✅ | – | – |
| Alumni Chat | – | – | ✅ | ✅ | – | ✅ |

---

## 🔒 Security Notes

- **JWT** stored in memory (not localStorage) to mitigate XSS
- **Helmet** sets secure HTTP headers on every response
- **CORS** uses an explicit origin whitelist (not `*`)
- **Rate limiting**: 100 req/15min globally; 20 POST/15min on API
- **File uploads**: MIME-type and extension validation; 5–20MB limits
- **HTML sanitization**: `sanitize-html` on announcement bodies
- **IDOR protection**: student profile routes use `req.user._id` only (never a URL param)
- **Admin-only**: all destructive operations (delete user, delete message) require `admin` role
- **Blocked users**: checked on every authenticate() call — no stale tokens

---

## 🧪 Test Checklist

See [TEST_CHECKLIST.md](./TEST_CHECKLIST.md) for the full manual test plan covering all 6 roles.

---

## 📦 Deployment

### Backend → Render

The Render service configuration is in `soet-api/render.yaml` (root directory
`soet-api`, build command `npm ci`, start command `npm start`, health check
`/health`). Connect the repository to Render and enable deploys from `main`.

To publish a change:

1. Review `git status` and `git diff --check`. Confirm no `.env` files,
   credentials, personal records, or unapproved assets are staged.
2. From `soet-api`, run `npm test`; from `soet-client`, run `npm run build`.
3. Push a branch and open a pull request. Wait for the GitHub Actions checks to
   pass, then merge the approved pull request to `main`.
4. Render will deploy the new `main` commit automatically if auto-deploy is
   enabled. Otherwise, open the `soet-api` service in Render and choose
   **Manual Deploy → Deploy latest commit**.
5. Follow the Render deploy logs until the service is live, then verify its
   `/health` endpoint.

Keep the required production variables configured in Render's environment
settings; never commit them. Do not run seed scripts against production.

### Frontend → Cloudflare Pages

1. Set the project root directory to `soet-client`.
2. Build command: `npm run build`; output directory: `dist`.
3. In **Settings → Variables and Secrets**, add these build variables for the
   Production environment:
   - `VITE_API_BASE_URL=https://api.soet.ac.in` (a custom domain on the Render service. On an `onrender.com` address Safari blocks the login cookie, so people are logged out on every refresh)
   - `VITE_GOOGLE_CLIENT_ID` set to the same Google OAuth Web client ID as the API.
4. Add the deployed site origins (including any Pages preview domain you use)
   to the Google OAuth client's authorized JavaScript origins.

Keep the local `soet-client/.env` pointed at `http://localhost:5000` for
development. Configure production values in the hosting dashboards rather
than committing local `.env` files. Vite embeds `VITE_*` values in the built
frontend, so these must not contain secrets such as the Google Client Secret.

---

## 📂 Frontend

The active React application is in `soet-client`. All frontend changes should
be made there.
