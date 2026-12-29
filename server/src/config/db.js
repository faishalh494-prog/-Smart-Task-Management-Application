const { Pool } = require("pg");

// Supabase/PostgreSQL connection (Phase 3)
// Managed providers (Render, Supabase) require SSL; local Postgres does not
const isManaged = /render\.com|supabase\.(co|com)/.test(process.env.DATABASE_URL || "");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isManaged ? { rejectUnauthorized: false } : false,
});

module.exports = pool;
