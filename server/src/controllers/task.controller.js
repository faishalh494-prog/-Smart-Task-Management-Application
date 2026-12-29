const pool = require("../config/db");

// All queries are scoped to req.user.id so users only access their own tasks (Phase 4)

// GET /api/tasks (Phase 2 + 3)
exports.getTasks = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { next(err); }
};

// POST /api/tasks (Phase 2)
exports.createTask = async (req, res, next) => {
  try {
    const { title, description = "", priority = "medium", status = "todo", due_date = null } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO tasks (user_id, title, description, priority, status, due_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id, title, description, priority, status, due_date]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
};

// PUT /api/tasks/:id — edit, owner-only (Phase 2)
exports.updateTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, due_date } = req.body;
    const { rows } = await pool.query(
      `UPDATE tasks SET
         title = COALESCE($2, title),
         description = COALESCE($3, description),
         priority = COALESCE($4, priority),
         status = COALESCE($5, status),
         due_date = COALESCE($6, due_date),
         updated_at = now()
       WHERE id = $1 AND user_id = $7 RETURNING *`,
      [req.params.id, title, description, priority, status, due_date, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Task not found" });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// PATCH /api/tasks/:id/status — status update (Phase 2)
exports.updateStatus = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "UPDATE tasks SET status = $2, updated_at = now() WHERE id = $1 AND user_id = $3 RETURNING *",
      [req.params.id, req.body.status, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Task not found" });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// DELETE /api/tasks/:id — owner-only (Phase 2)
exports.deleteTask = async (req, res, next) => {
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!rowCount) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) { next(err); }
};
