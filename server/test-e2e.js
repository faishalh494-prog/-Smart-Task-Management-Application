
// End-to-end API tests: auth, validation, CRUD, ownership isolation
const BASE = "http://localhost:5000/api";
let pass = 0, fail = 0;
const results = [];

function check(name, cond, detail = "") {
  if (cond) { pass++; results.push("  PASS  " + name); }
  else { fail++; results.push("  FAIL  " + name + (detail ? " -> " + detail : "")); }
}

async function req(method, path, { body, token } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
}

const uniq = Date.now();
const userA = { email: "alice" + uniq + "@test.com", password: "secret123", fullName: "Alice A" };
const userB = { email: "bob" + uniq + "@test.com", password: "secret456", fullName: "Bob B" };

(async () => {
  // ---------- Health ----------
  let r = await req("GET", "/health");
  check("health endpoint returns ok", r.status === 200 && r.data.status === "ok");

  // ---------- Registration (Phase 4) ----------
  r = await req("POST", "/auth/register", { body: userA });
  check("register valid user -> 201 + token", r.status === 201 && !!r.data.token, "got " + r.status);
  const tokenA = r.data && r.data.token;

  r = await req("POST", "/auth/register", { body: userA });
  check("duplicate email rejected -> 409", r.status === 409, "got " + r.status);

  r = await req("POST", "/auth/register", { body: { email: "not-an-email", password: "secret123" } });
  check("invalid email rejected -> 400", r.status === 400, "got " + r.status);

  r = await req("POST", "/auth/register", { body: { email: "x" + uniq + "@t.com", password: "123" } });
  check("short password rejected -> 400", r.status === 400, "got " + r.status);

  // ---------- Login ----------
  r = await req("POST", "/auth/login", { body: { email: userA.email, password: "WRONG" } });
  check("wrong password rejected -> 401", r.status === 401, "got " + r.status);

  r = await req("POST", "/auth/login", { body: { email: userA.email, password: userA.password } });
  check("login valid -> 200 + token", r.status === 200 && !!r.data.token, "got " + r.status);

  // ---------- Auth protection ----------
  r = await req("GET", "/tasks");
  check("tasks without token -> 401", r.status === 401, "got " + r.status);

  r = await req("GET", "/tasks", { token: "garbage.token.here" });
  check("invalid token -> 401", r.status === 401, "got " + r.status);

  // ---------- Task CRUD (Phase 2) ----------
  r = await req("POST", "/tasks", { token: tokenA, body: {} });
  check("create task without title -> 400", r.status === 400, "got " + r.status);

  r = await req("POST", "/tasks", { token: tokenA, body: { title: "T", priority: "urgent" } });
  check("invalid priority rejected -> 400", r.status === 400, "got " + r.status);

  r = await req("POST", "/tasks", { token: tokenA, body: { title: "Write report", description: "Q4 report", priority: "high", due_date: "2027-01-15" } });
  check("create task -> 201 with data", r.status === 201 && r.data.title === "Write report" && r.data.priority === "high", "got " + r.status);
  const task1 = r.data && r.data.id;

  r = await req("POST", "/tasks", { token: tokenA, body: { title: "Buy groceries", priority: "low" } });
  const task2 = r.data && r.data.id;
  check("create second task -> 201", r.status === 201, "got " + r.status);

  r = await req("GET", "/tasks", { token: tokenA });
  check("list tasks -> 2 tasks", r.status === 200 && Array.isArray(r.data) && r.data.length === 2, "got " + r.status);

  // ---------- Edit / status (Phase 2) ----------
  r = await req("PUT", "/tasks/" + task1, { token: tokenA, body: { title: "Write report v2", description: "updated", priority: "medium", due_date: "2027-02-01" } });
  check("edit task -> 200 updated fields", r.status === 200 && r.data.title === "Write report v2" && r.data.priority === "medium", "got " + r.status);

  r = await req("PATCH", "/tasks/" + task1 + "/status", { token: tokenA, body: { status: "in_progress" } });
  check("status update -> in_progress", r.status === 200 && r.data.status === "in_progress", "got " + r.status);

  r = await req("PATCH", "/tasks/" + task1 + "/status", { token: tokenA, body: { status: "bogus" } });
  check("invalid status rejected -> 400", r.status === 400, "got " + r.status);

  r = await req("PATCH", "/tasks/not-a-uuid/status", { token: tokenA, body: { status: "done" } });
  check("invalid uuid rejected -> 400", r.status === 400, "got " + r.status);

  r = await req("PATCH", "/tasks/" + task1 + "/status", { token: tokenA, body: { status: "done" } });
  check("status update -> done", r.status === 200 && r.data.status === "done", "got " + r.status);

  // ---------- Ownership isolation (Phase 4) ----------
  r = await req("POST", "/auth/register", { body: userB });
  const tokenB = r.data && r.data.token;
  check("register second user -> 201", r.status === 201, "got " + r.status);

  r = await req("GET", "/tasks", { token: tokenB });
  check("user B sees zero tasks (isolation)", r.status === 200 && r.data.length === 0, "got " + r.status + " len " + (r.data && r.data.length));

  r = await req("GET", "/tasks/" + task1, { token: tokenB });
  check("user B cannot read user A task", r.status === 404 || r.status === 405, "got " + r.status);

  r = await req("PUT", "/tasks/" + task1, { token: tokenB, body: { title: "hijack" } });
  check("user B cannot edit user A task", r.status === 404, "got " + r.status);

  r = await req("PATCH", "/tasks/" + task1 + "/status", { token: tokenB, body: { status: "done" } });
  check("user B cannot change status of user A task", r.status === 404, "got " + r.status);

  r = await req("DELETE", "/tasks/" + task1, { token: tokenB });
  check("user B cannot delete user A task", r.status === 404, "got " + r.status);

  // A's task still intact
  r = await req("GET", "/tasks", { token: tokenA });
  const t1 = (r.data || []).find(t => t.id === task1);
  check("user A task unchanged after B's attempts", t1 && t1.title === "Write report v2" && t1.status === "done");

  // ---------- Delete + logout ----------
  r = await req("DELETE", "/tasks/" + task2, { token: tokenA });
  check("delete own task -> 200", r.status === 200, "got " + r.status);

  r = await req("DELETE", "/tasks/" + task2, { token: tokenA });
  check("delete again -> 404", r.status === 404, "got " + r.status);

  r = await req("POST", "/auth/logout", { token: tokenA });
  check("logout -> 200", r.status === 200, "got " + r.status);

  // ---------- Summary ----------
  console.log(results.join("\n"));
  console.log("\nRESULT: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("SUITE ERROR:", e.message); process.exit(2); });
