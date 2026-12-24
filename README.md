# Full Stack User Authentication System

A complete full-stack user authentication and authorization system built with **React.js (Vite)**, **Node.js**, **Express.js**, **MongoDB**, **Mongoose**, **bcrypt**, and **JSON Web Tokens (JWT)**.

## Features

- **User Registration** — Full Name, Email Address, Password, and Confirm Password with client- and server-side validation, password strength feedback, duplicate email rejection (`409 Conflict`), and salted `bcrypt` password hashing.
- **User Login** — Verifies credentials with `bcrypt.compare()`, returns generic error responses on failure (prevents account enumeration), and issues a signed JWT with configurable expiry.
- **JWT Authorization Middleware** — Validates `Authorization: Bearer <JWT_TOKEN>` headers, checks signature, expiry, and user existence, and rejects missing/invalid/expired tokens with `401 Unauthorized`.
- **Protected Dashboard** — Fetches live user profile (`GET /api/auth/profile`) and dashboard metadata (`GET /api/dashboard`), shows live session expiration countdown, and redirects unauthenticated or expired sessions to `/login`.
- **Logout Flow** — Clears the stored token and client-side authentication state, redirects to `/login`, and blocks subsequent access to protected routes.

## Project Structure

```text
Full Stack User Authorization system/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Alert.jsx
│   │   │   ├── AuthLayout.jsx
│   │   │   └── Icons.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Register.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── routes/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── services/
│   │   │   └── authService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── dashboardRoutes.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and set your own values:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for the Express API server | `5000` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/auth_system_db` |
| `JWT_SECRET` | Long random secret used to sign/verify JWTs (required) | *(generate with command below)* |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1h`, `30m`, `1d`) | `1h` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS (comma-separated) | `http://localhost:5173` |

Generate a secure random `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> **Note:** Never commit `.env` files or include populated `.env` files with real secrets in submissions.

### Frontend (`frontend/.env`, optional)

By default, the Vite dev server proxies `/api` requests to `http://localhost:5000`. If deploying separately or using a different backend URL, copy `frontend/.env.example` to `frontend/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL for backend API requests | `http://localhost:5000/api` |

## Installation & Running Locally

### 1. Start the Backend

```bash
cd backend
npm install
# Create .env from .env.example and set a strong JWT_SECRET
npm run dev
```

For production mode:

```bash
npm start
```

The backend runs on `http://localhost:5000`. Verify it with `GET http://localhost:5000/api/health`.

### 2. Start the Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

To create a production build:

```bash
npm run build
npm run preview
```

## API Reference

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`, `confirmPassword`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT (`email`, `password`) |
| `GET` | `/api/auth/profile` | Protected | Return the authenticated user's profile (no password hash) |
| `GET` | `/api/dashboard` | Protected | Return dashboard data and session metadata for the authenticated user |

### Protected Request Header Format

```http
Authorization: Bearer <JWT_TOKEN>
```

### Example Status Codes

- `201 Created` — User registered successfully
- `200 OK` — Login succeeded or protected resource returned
- `400 Bad Request` — Validation error or malformed JSON
- `401 Unauthorized` — Invalid credentials, missing token, invalid token, or expired token
- `409 Conflict` — Email address already registered
- `404 Not Found` — Unknown API route

## Security Considerations

- **Password storage:** Passwords are automatically hashed in the Mongoose `pre('save')` hook using `bcrypt` with 10 salt rounds. The `password` field sets `select: false` and is stripped from all API responses via `toSafeJSON()`.
- **No user enumeration on login:** Invalid email and invalid password both return `401` with the generic message `"Invalid email or password."`.
- **Fail-fast configuration:** The server refuses to start if `JWT_SECRET` is missing.
- **Token storage trade-off:** This project stores the JWT in `localStorage` to match the assignment's `Authorization: Bearer <JWT_TOKEN>` header specification. While convenient for decoupled SPAs, `localStorage` is readable by JavaScript and therefore vulnerable if an XSS defect is introduced. In production systems, prefer `HttpOnly`, `Secure`, `SameSite` cookies alongside CSRF protections and strict Content Security Policy (CSP) headers.

## Testing & Acceptance Checklist

- [x] New users can register with valid details
- [x] Duplicate email addresses are rejected (`409 Conflict`)
- [x] Passwords are stored as bcrypt hashes, never plain text
- [x] Valid credentials allow login and return a signed JWT
- [x] Invalid credentials are rejected with `401 Unauthorized` without revealing email vs. password
- [x] Protected APIs reject missing, invalid, and expired tokens (`401 Unauthorized`)
- [x] Authenticated users can view their profile and dashboard
- [x] Unauthenticated users are redirected away from `/dashboard` to `/login`
- [x] Logout clears the client-side token and prevents further authenticated use of the session
