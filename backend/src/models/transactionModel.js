import { getPool } from "../config/db.js";

export async function getAllTransactions(userId) {
  const pool = await getPool();
  const [rows] = await pool.query(
    "SELECT id, description, amount, type, category, DATE_FORMAT(date, '%Y-%m-%d') AS date FROM transactions WHERE user_id = ? ORDER BY date DESC, id DESC",
    [userId]
  );
  // mysql2 returns DECIMAL as strings by default; convert so the frontend math works correctly.
  return rows.map((r) => ({
    ...r,
    id: r.id?.toString?.() ?? r.id,
    amount: Number(r.amount),
  }));
}

export async function createTransaction(userId, data) {
  const pool = await getPool();
  const { description, amount, type, category, date } = data;

  const [result] = await pool.query(
    `
      INSERT INTO transactions (description, amount, type, category, date, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [description, amount, type, category, date, userId]
  );

  return {
    id: result.insertId.toString(),
    description,
    amount: Number(amount),
    type,
    category,
    date,
  };
}

export async function deleteTransactionById(id, userId) {
  const pool = await getPool();
  const [result] = await pool.query("DELETE FROM transactions WHERE id = ? AND user_id = ?", [id, userId]);
  return { affectedRows: result.affectedRows ?? 0 };
}

