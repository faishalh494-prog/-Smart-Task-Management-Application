
// Persistence test (Phase 3): user registered in a PREVIOUS server session can log in
// and still sees their tasks after the API was fully stopped and restarted.
const alice = { email: "alice1798563793725@test.com", password: "secret123" };
let pass = 0, fail = 0;
const check = (n, c, d = "") => { c ? pass++ : fail++; console.log((c ? "  PASS  " : "  FAIL  ") + n + (c ? "" : " -> " + d)); };

(async () => {
  const login = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(alice),
  });
  const loginData = await login.json();
  check("login after full server restart -> 200 + token", login.status === 200 && !!loginData.token, "got " + login.status);

  const tasks = await fetch("http://localhost:5000/api/tasks", {
    headers: { Authorization: "Bearer " + loginData.token },
  });
  const rows = await tasks.json();
  check("tasks persisted across restart", tasks.status === 200 && Array.isArray(rows) && rows.length === 1, "got " + tasks.status + ", len " + (rows && rows.length));
  const t = rows[0] || {};
  check("task fields intact (title/priority/status/due_date)",
    t.title === "Write report v2" && t.priority === "medium" && t.status === "done" && !!t.due_date,
    JSON.stringify(t).slice(0, 120));

  console.log("\nRESULT: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("ERR:", e.message); process.exit(2); });
