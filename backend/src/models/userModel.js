import { getPool } from "../config/db.js";

export async function findUserByEmail(email) {
  const pool = await getPool();
  const [rows] = await pool.query("SELECT id, email, password_hash FROM users WHERE email = ? LIMIT 1", [email]);
  return rows?.[0] ?? null;
}

export async function createUser(email, passwordHash) {
  const pool = await getPool();
  const [result] = await pool.query(
    "INSERT INTO users (email, password_hash) VALUES (?, ?)",
    [email, passwordHash]
  );

  return { id: result.insertId.toString(), email };
}

