const { Pool } = require("pg");

// Supabase/PostgreSQL connection (Phase 3)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes("supabase")
    ? { rejectUnauthorized: false }
    : false,
});

module.exports = pool;
