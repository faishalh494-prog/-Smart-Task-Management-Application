const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// POST /api/auth/register (Phase 4)
exports.register = async (req, res, next) => {
  try {
    const { email, password, fullName } = req.body;
    const { rows } = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (rows.length) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows: created } = await pool.query(
      "INSERT INTO users (email, password_hash, full_name) VALUES ($1, $2, $3) RETURNING id, email, full_name",
      [email, passwordHash, fullName || null]
    );
    res.status(201).json({ token: signToken(created[0]), user: created[0] });
  } catch (err) { next(err); }
};

// POST /api/auth/login (Phase 4)
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    res.json({
      token: signToken(user),
      user: { id: user.id, email: user.email, full_name: user.full_name },
    });
  } catch (err) { next(err); }
};

// POST /api/auth/logout — stateless JWT: client discards token
exports.logout = (_req, res) => res.json({ message: "Logged out successfully" });
