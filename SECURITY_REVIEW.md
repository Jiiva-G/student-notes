# Bonus: AI security review of `server/routes/noteRoutes.js`

This is the kind of answer students should get when they ask an AI tool to "review this Express route for security issues". Use it to compare with theirs.

## Already handled in this project

| Risk | How the code handles it |
|---|---|
| Reading or changing someone else's notes | Every query includes `user: req.user.id`, so another user's note returns 404 |
| Calling the API without logging in | `auth` middleware runs before all `/api/notes` routes → 401 |
| Client setting fields it shouldn't (`user`, `file`) | `pickFields` accepts only `title`, `content` and `subject` |
| Search text breaking the query or running slow regex | `escapeRegex` escapes special characters before `$regex` |
| Huge or dangerous uploads | Multer allows only PDF/JPG/PNG, 2 MB max, with a random server-chosen file name |
| Leaking internals in errors | `errorHandler` logs details on the server and sends a short message to the user |
| Password exposure | Passwords are bcrypt hashes; the hash is never sent back; login gives the same message for a wrong email or password |

## Worth improving for a real app

1. **Uploaded files are public.** Anyone with the exact `/uploads/...` URL can open a file. A real app would serve files through a protected route that checks the owner, or use signed URLs from cloud storage.
2. **No rate limit on login.** Someone could try thousands of passwords. Add `express-rate-limit` on `/api/auth`.
3. **File type is checked from the browser's `mimetype`.** It can be faked. Checking the file's first bytes (for example with the `file-type` package) is stronger.
4. **Token in localStorage.** Fine for learning, but an XSS bug could read it. Production apps often use an httpOnly cookie.
5. **Missing security headers.** Add `helmet()` in `app.js`.
6. **Local disk storage.** Render's free tier forgets files after a restart. Use Cloudinary or S3 when deploying (T19).
