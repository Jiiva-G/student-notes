// scripts/smoke-test.js: checks the whole API from login to upload.
// 1. Start the server (npm run dev)   2. In another terminal: npm run smoke
// Uses Node 18+ built-in fetch, FormData and Blob. Creates two test users and cleans up its notes.

const API = process.env.API_URL || "http://localhost:5000/api";
const SERVER = API.replace(/\/api\/?$/, "");
let passed = 0;
let failed = 0;

const check = (name, ok, extra = "") => {
  if (ok) passed++;
  else failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra ? `  →  ${extra}` : ""}`);
};

const call = async (method, path, { token, body, form } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(API + path, { method, headers, body: form ?? (body ? JSON.stringify(body) : undefined) });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
};

const run = async () => {
  const stamp = Date.now();
  const userA = { name: "Test Priya", email: `priya${stamp}@test.com`, password: "secret123" };
  const userB = { name: "Test Arun", email: `arun${stamp}@test.com`, password: "secret123" };

  // Health
  let r = await call("GET", "/health");
  check("GET /health returns ok", r.status === 200 && r.data?.status === "ok", JSON.stringify(r));

  // Register + login
  r = await call("POST", "/auth/register", { body: userA });
  check("Register user A → 201 with token", r.status === 201 && r.data?.token, JSON.stringify(r));
  r = await call("POST", "/auth/register", { body: userA });
  check("Register same email again → 409", r.status === 409, JSON.stringify(r));
  r = await call("POST", "/auth/register", { body: { email: "x@test.com" } });
  check("Register with missing fields → 400", r.status === 400, JSON.stringify(r));
  r = await call("POST", "/auth/login", { body: { email: userA.email, password: "wrong-pass" } });
  check("Login with wrong password → 401", r.status === 401, JSON.stringify(r));
  r = await call("POST", "/auth/login", { body: { email: userA.email, password: userA.password } });
  check("Login with right password → 200 with token", r.status === 200 && r.data?.token, JSON.stringify(r));
  check("Login response hides the password hash", r.data?.user && !("password" in r.data.user));
  const tokenA = r.data?.token;
  r = await call("GET", "/auth/me", { token: tokenA });
  check("GET /auth/me returns user A", r.status === 200 && r.data?.email === userA.email, JSON.stringify(r));

  // Protection
  r = await call("GET", "/notes");
  check("GET /notes without token → 401", r.status === 401, JSON.stringify(r));
  r = await call("GET", "/notes", { token: "not-a-real-token" });
  check("GET /notes with a fake token → 401", r.status === 401, JSON.stringify(r));

  // CRUD
  r = await call("POST", "/notes", { token: tokenA, body: { title: "React hooks", content: "useState, useEffect", subject: "Computer Science" } });
  check("Create note → 201", r.status === 201 && r.data?._id, JSON.stringify(r));
  const noteId = r.data?._id;
  r = await call("POST", "/notes", { token: tokenA, body: { title: "Integration formulas", subject: "Maths" } });
  check("Create second note → 201", r.status === 201, JSON.stringify(r));
  const note2Id = r.data?._id;
  r = await call("POST", "/notes", { token: tokenA, body: { title: "   " } });
  check("Create note with empty title → 400", r.status === 400, JSON.stringify(r));
  r = await call("POST", "/notes", { token: tokenA, body: { title: "Bad subject", subject: "Cooking" } });
  check("Create note with unknown subject → 400", r.status === 400, JSON.stringify(r));

  r = await call("GET", "/notes", { token: tokenA });
  check("List notes → 2 notes", r.status === 200 && r.data?.length === 2, JSON.stringify(r));
  r = await call("GET", "/notes?search=REACT", { token: tokenA });
  check("Search 'REACT' (ignores case) → 1 note", r.data?.length === 1 && r.data[0].title === "React hooks", JSON.stringify(r));
  r = await call("GET", "/notes?search=(", { token: tokenA });
  check("Search with a special character does not crash", r.status === 200, JSON.stringify(r));
  r = await call("GET", "/notes?subject=Maths", { token: tokenA });
  check("Filter subject=Maths → 1 note", r.data?.length === 1 && r.data[0].subject === "Maths", JSON.stringify(r));

  r = await call("PUT", `/notes/${noteId}`, { token: tokenA, body: { title: "React hooks (updated)" } });
  check("Update note → returns the NEW title", r.status === 200 && r.data?.title === "React hooks (updated)", JSON.stringify(r));
  r = await call("GET", "/notes/not-an-id", { token: tokenA });
  check("GET /notes/not-an-id → 400 Invalid id", r.status === 400, JSON.stringify(r));

  // Authorization: user B must not touch user A's notes
  r = await call("POST", "/auth/register", { body: userB });
  const tokenB = r.data?.token;
  r = await call("GET", "/notes", { token: tokenB });
  check("User B sees 0 notes", r.status === 200 && r.data?.length === 0, JSON.stringify(r));
  r = await call("PUT", `/notes/${noteId}`, { token: tokenB, body: { title: "hacked" } });
  check("User B cannot update user A's note → 404", r.status === 404, JSON.stringify(r));
  r = await call("DELETE", `/notes/${noteId}`, { token: tokenB });
  check("User B cannot delete user A's note → 404", r.status === 404, JSON.stringify(r));

  // Upload
  const pdf = new Blob(["%PDF-1.4\n% smoke test file\n"], { type: "application/pdf" });
  let form = new FormData();
  form.append("file", pdf, "unit1.pdf");
  r = await call("POST", `/notes/${noteId}/upload`, { token: tokenA, form });
  check("Upload a PDF → saved on the note", r.status === 200 && r.data?.file?.startsWith("/uploads/"), JSON.stringify(r));
  if (r.data?.file) {
    const fileRes = await fetch(SERVER + r.data.file);
    check("Uploaded file can be opened at /uploads/…", fileRes.status === 200, `status ${fileRes.status}`);
  }
  form = new FormData();
  form.append("file", new Blob(["hello"], { type: "text/plain" }), "notes.txt");
  r = await call("POST", `/notes/${noteId}/upload`, { token: tokenA, form });
  check("Upload a .txt file → 400 (not allowed)", r.status === 400, JSON.stringify(r));
  form = new FormData();
  form.append("image", pdf, "unit1.pdf");
  r = await call("POST", `/notes/${noteId}/upload`, { token: tokenA, form });
  check("Upload with the wrong field name → 400", r.status === 400, JSON.stringify(r));

  // Delete (clean up)
  for (const id of [noteId, note2Id]) {
    r = await call("DELETE", `/notes/${id}`, { token: tokenA });
    check(`Delete note ${id} → 200`, r.status === 200, JSON.stringify(r));
  }
  r = await call("GET", "/notes", { token: tokenA });
  check("After delete → 0 notes", r.data?.length === 0, JSON.stringify(r));

  console.log(`\n${passed} passed, ${failed} failed`);
  console.log("Test users created:", userA.email, userB.email, "(delete them in Atlas if you like)");
  process.exit(failed ? 1 : 0);
};

run().catch((err) => {
  console.error("Could not reach the API at", API, "→ is the server running?\n", err.message);
  process.exit(1);
});
