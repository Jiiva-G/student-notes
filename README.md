# Student Notes: T17 lab reference solution

A full stack notes app built with **React (Vite) + Express + MongoDB**. It solves every level of the T17 lab exercise, so you can run it before class and compare it with the students' work.

| Lab level | What it does | Where to look |
|---|---|---|
| 1 · React warm-up | Like button (useState), users list from an API (useEffect) | `client/src/pages/WarmUp.jsx` |
| 2 · Connect + CRUD | Note model; create, list, edit and delete notes with Axios | `server/models/Note.js`, `server/routes/noteRoutes.js`, `client/src/pages/Notes.jsx` |
| 3 · Login | Register and login with JWT, AuthContext, interceptors, protected `/notes` | `server/routes/authRoutes.js`, `server/middleware/auth.js`, `client/src/context/AuthContext.jsx`, `client/src/api/api.js`, `client/src/components/ProtectedRoute.jsx` |
| 4 · Polish | Search by title, subject filter, loading/error/empty states, PDF/image upload | `noteRoutes.js` (GET `/` and `/:id/upload`), `server/middleware/upload.js`, `client/src/components/FileUpload.jsx` |
| Bonus · AI review | A security review of the notes routes | `SECURITY_REVIEW.md` |

## 1. Set up (first time)

You need Node.js 20+ and a free MongoDB Atlas cluster.

```bash
# Backend
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env
# open .env and paste your Atlas connection string into MONGO_URI, and set JWT_SECRET

# Frontend (second terminal)
cd client
npm install
cp .env.example .env
```

In Atlas: **Network Access → Add IP Address → Allow access from anywhere (0.0.0.0/0)** for the class, or add your own IP.

## 2. Run it (two terminals)

```bash
cd server && npm run dev      # → MongoDB connected, Server running on http://localhost:5000
cd client && npm run dev      # → open http://localhost:5173
```

## 3. Test it

**Automatic API test (about 30 checks):** with the server running, open a third terminal:

```bash
cd server && npm run smoke
```

It registers two test users, then checks login, the 401 guards, CRUD, search, filter, ownership (user B cannot touch user A's notes), upload rules and delete. Every line should say `PASS`.

**Manual checklist in the browser:**

- [ ] Open `/notes` while logged out → you are sent to `/login`
- [ ] Register → you land on `/notes` and the navbar says "Hi, <name>"
- [ ] Add a note with an empty title → error message, nothing saved
- [ ] Add 2 notes with different subjects → both appear at the top
- [ ] Type in the search box → the list filters after a short pause
- [ ] Pick a subject in the filter → only that subject shows
- [ ] Edit a note → the form fills in; Save updates the card
- [ ] Upload a PDF to a note → "Attachment" link appears and opens the file
- [ ] Upload a .txt or a file over 2 MB → clear error message
- [ ] Delete a note → confirm box, then it disappears
- [ ] Refresh the page → still logged in
- [ ] Logout, then log in with a wrong password → "Invalid email or password"
- [ ] Stop the server and refresh `/notes` → "Cannot reach the server" (error state)
- [ ] `/warmup` → the Like button counts up and down; the users list loads

## 4. Folder structure

```text
student-notes/
├── server/                    # Express backend
│   ├── models/                # User.js, Note.js (Mongoose schemas)
│   ├── routes/                # authRoutes.js, noteRoutes.js
│   ├── middleware/            # auth.js (JWT guard), upload.js (Multer), errorHandler.js
│   ├── scripts/smoke-test.js  # npm run smoke
│   ├── uploads/               # uploaded files (not in Git)
│   ├── app.js                 # Express app: middleware + routes
│   └── server.js              # entry point: connect MongoDB, then listen
└── client/                    # React (Vite) frontend
    └── src/
        ├── api/api.js         # Axios instance + interceptors
        ├── context/           # AuthContext.jsx
        ├── components/        # Navbar, ProtectedRoute, NoteForm, NoteItem, FileUpload
        └── pages/             # WarmUp, Login, Register, Notes
```

## 5. API reference

| Method | URL | Auth | What it does |
|---|---|---|---|
| GET | `/api/health` | – | `{ status: "ok" }` |
| POST | `/api/auth/register` | – | Create an account → `{ token, user }` |
| POST | `/api/auth/login` | – | Log in → `{ token, user }` |
| GET | `/api/auth/me` | ✓ | The logged-in user |
| GET | `/api/notes?search=&subject=` | ✓ | My notes, newest first |
| GET | `/api/notes/subjects` | ✓ | Subject list for the dropdown |
| GET | `/api/notes/:id` | ✓ | One note |
| POST | `/api/notes` | ✓ | Create `{ title, content, subject }` |
| PUT | `/api/notes/:id` | ✓ | Update |
| DELETE | `/api/notes/:id` | ✓ | Delete (also removes its file) |
| POST | `/api/notes/:id/upload` | ✓ | Form field `file`: PDF, JPG or PNG, 2 MB max |

## 6. Common problems

| You see | Fix |
|---|---|
| `MongoDB connection failed` | Check `MONGO_URI` in `server/.env` and the Atlas IP access list |
| `Missing MONGO_URI or JWT_SECRET` | You did not create `server/.env` |
| CORS error in the browser | `CLIENT_URL` in `server/.env` must be `http://localhost:5173` |
| "Cannot reach the server" | Start the backend; check `VITE_API_URL` in `client/.env`, then restart `npm run dev` |
| Kicked out to `/login` | The token expired (1 day). Log in again |

Versions used: Express 5, Mongoose 9, Multer 2, React 19, React Router 7, Vite 8, Axios 1.
