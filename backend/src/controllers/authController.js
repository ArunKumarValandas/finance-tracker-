import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createUser, findUserByEmail } from "../models/userModel.js";
import { getPool } from "../config/db.js";

const { JWT_SECRET = "change_this_secret", JWT_EXPIRES_IN = "7d" } = process.env;

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export async function register(req, res) {
  const { email, password } = req.body || {};

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ message: "Valid email is required" });
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  try {
    const existing = await findUserByEmail(email.toLowerCase());
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser(email.toLowerCase(), passwordHash);

    // Assign any old/unassigned transactions to the newly created user.
    const pool = await getPool();
    await pool.query("UPDATE transactions SET user_id = ? WHERE user_id IS NULL", [user.id]);

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error("Register error", err);
    return res.status(500).json({ message: "Failed to register" });
  }
}

export async function login(req, res) {
  const { email, password } = req.body || {};

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ message: "Valid email is required" });
  }
  if (!password || typeof password !== "string") {
    return res.status(400).json({ message: "Password is required" });
  }

  try {
    const user = await findUserByEmail(email.toLowerCase());
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Assign any old/unassigned transactions to the logged-in user.
    const pool = await getPool();
    await pool.query("UPDATE transactions SET user_id = ? WHERE user_id IS NULL", [user.id]);

    const token = signToken({ id: user.id.toString(), email: user.email });
    return res.status(200).json({ token, user: { id: user.id.toString(), email: user.email } });
  } catch (err) {
    console.error("Login error", err);
    return res.status(500).json({ message: "Failed to login" });
  }
}

