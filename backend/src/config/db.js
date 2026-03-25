import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const {
  DB_HOST = "localhost",
  DB_PORT = "3306",
  DB_USER = "root",
  DB_PASSWORD = "",
  DB_NAME = "coin_care_db",
} = process.env;

let pool;

export async function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
}

export async function initDb() {
  const rootConnection = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
  });

  await rootConnection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await rootConnection.end();

  const pool = await getPool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      email VARCHAR(255) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY idx_users_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Create base transactions table (if it doesn't exist yet)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS transactions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      description VARCHAR(255) NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      type ENUM('income', 'expense') NOT NULL,
      category ENUM(
        'salary',
        'freelance',
        'food',
        'transport',
        'entertainment',
        'shopping',
        'bills',
        'health',
        'education',
        'other'
      ) NOT NULL DEFAULT 'other',
      date DATE NOT NULL,
      user_id BIGINT UNSIGNED NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_type (type),
      KEY idx_category (category),
      KEY idx_date (date),
      KEY idx_user_id (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // If the table already existed without user_id, add it now.
  const [cols] = await pool.query(
    `
      SELECT COUNT(*) AS count
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'transactions' AND COLUMN_NAME = 'user_id'
    `,
    [DB_NAME]
  );

  if (cols?.[0]?.count === 0) {
    await pool.query("ALTER TABLE transactions ADD COLUMN user_id BIGINT UNSIGNED NULL");
    // Add index for faster filtering if it didn't exist before.
    try {
      await pool.query("CREATE INDEX idx_user_id ON transactions(user_id)");
    } catch (e) {
      // ignore if index already exists or MySQL doesn't support creation at this stage
    }
  }
}

