# Hirely — Full-Stack Job Board Platform
 
Hirely is a full-stack MERN job board where employers can post and manage job listings, and candidates can browse roles, upload resumes, and track their applications — all with role-based authentication and a clean, responsive UI.
 
With a focus on production-style architecture: MVC backend structure, JWT-based auth, file uploads via Multer, and a component-driven React frontend.
 
---
 
## Screenshots
 
### Home page
<img width="1901" height="870" alt="Screenshot 2026-08-04 170451" src="https://github.com/user-attachments/assets/7ac12b0e-7a1c-4ccd-9479-d8ce9112c055" />

 
### Job listings with search & filters
<img width="1901" height="874" alt="Screenshot 2026-08-04 170513" src="https://github.com/user-attachments/assets/2e6b2a8f-de94-453a-8b79-8f74b12c415c" />

 
### Employer view — applicants for a job posting
<img width="1896" height="869" alt="Screenshot 2026-08-04 170539" src="https://github.com/user-attachments/assets/aeea212c-aa15-48c0-9bf6-d6fbf8a57a94" />

 
---
 
## Features
 
- **Authentication** — register/login as an Employer or Candidate, JWT-based sessions, role-based route protection
- **Job listings** — public browsing with keyword, location, and category search/filters
- **Job details** — full job description, company info, and an apply flow for candidates
- **Resume upload** — candidates apply with a PDF/DOC/DOCX resume, validated and stored server-side via Multer
- **Candidate dashboard** — track the live status of every application (pending / reviewed / accepted / rejected)
- **Employer dashboard** — post new jobs, view and manage your own listings, delete postings
- **Applicant review** — employers view all applicants per job, open submitted resumes, and accept or reject candidates
- **Protected routes** — dashboards and employer-only actions are guarded on both frontend and backend
- **Responsive design** — mobile-friendly layout with a collapsible navigation menu
- **Basic anti-abuse measure** — registration blocks common disposable/temporary email domains
---
 
## Tech Stack
 
**Frontend**
- React (Vite)
- React Router DOM
- Axios
- Context API for global auth state
- Plain CSS with a small custom design system (CSS variables for color, spacing, radius, shadows)
**Backend**
- Node.js + Express.js
- MongoDB with Mongoose (MongoDB Atlas)
- JWT for authentication
- bcryptjs for password hashing
- Multer for resume file uploads
---
 
## Project Structure
 
```
job-board/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/      # Business logic (auth, jobs, applications)
│   ├── middleware/        # JWT auth, role checks, file upload handling
│   ├── models/            # User, Job, Application schemas
│   ├── routes/            # Express route definitions
│   ├── uploads/            # Uploaded resumes (gitignored)
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/    # Navbar, Footer, ProtectedRoute
    │   ├── pages/          # Home, JobListings, JobDetail, Dashboards, Auth pages
    │   ├── context/        # AuthContext (global user/session state)
    │   ├── services/       # Centralized Axios instance
    │   └── App.jsx
```
 
---
 
## Architecture Notes
 
- **Single `User` model with a `role` field** (`employer` | `candidate`) instead of separate collections — keeps auth logic unified while still supporting two distinct user experiences.
- **Resume URL is snapshotted onto each `Application`** rather than referenced live from the candidate's profile — so an employer always sees the exact resume that was submitted for that specific application, even if the candidate updates their profile resume later.
- **JWT payload carries `{ id, role }`**, allowing the frontend to route users to the correct dashboard immediately after login/register without an extra API call.
- **Role-based middleware** (`protect` + `authorizeRoles`) guards backend routes; a matching `ProtectedRoute` wrapper guards frontend routes — so access control is enforced on both layers, not just hidden in the UI.
---
 
## Running Locally
 
### Prerequisites
- Node.js installed
- A MongoDB Atlas cluster (or local MongoDB instance)
### Backend setup
 
```bash
cd backend
npm install
```
 
Create a `.env` file in `backend/`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
NODE_ENV=development
```
 
Run the server:
```bash
npm run dev
```
 
### Frontend setup
 
```bash
cd frontend
npm install
npm run dev
```
 
The app will be available at `http://localhost:5173`, connecting to the backend at `http://localhost:5000`.
 
---
 
## API Overview
 
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/jobs` | Public (supports `?keyword=&location=&category=`) |
| GET | `/api/jobs/:id` | Public |
| GET | `/api/jobs/my/listings` | Employer only |
| POST | `/api/jobs` | Employer only |
| PUT | `/api/jobs/:id` | Employer only (own jobs) |
| DELETE | `/api/jobs/:id` | Employer only (own jobs) |
| POST | `/api/applications/:jobId` | Candidate only (resume upload) |
| GET | `/api/applications/my` | Candidate only |
| GET | `/api/applications/job/:jobId` | Employer only (own jobs) |
| PUT | `/api/applications/:id/status` | Employer only |
 
---
 
## Known Limitations
 
A few things intentionally left out of scope to meet the project timeline — noted here rather than left silent:
 
- **No true email verification.** Registration blocks known disposable/temp-mail domains, but doesn't confirm real ownership of an email address via a confirmation link.
- **No email notifications.** Employers accepting/rejecting an application doesn't currently trigger an email to the candidate (Nodemailer was scoped but deferred).
- **No admin role.** Only `employer` and `candidate` roles currently exist — there's no platform-wide moderation account.
- **Not yet deployed to a public URL** — currently runs locally; deployment (Netlify/Vercel + Render) is planned as a next step.
---
 
## Author
 
Built by Aaryan Budakoti 
 <img width="1901" height="870" alt="Screenshot 2026-08-04 170451" src="https://github.com/user-attachments/assets/939e9358-8f5f-43fc-8d31-3472d5e7e397" />

