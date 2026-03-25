import { createTransaction, deleteTransactionById, getAllTransactions } from "../models/transactionModel.js";

function validateTransactionPayload(body) {
  const errors = [];
  const { description, amount, type, category, date } = body;

  if (!description || typeof description !== "string") {
    errors.push("description is required and must be a string");
  }

  const numAmount = Number(amount);
  if (Number.isNaN(numAmount) || numAmount < 0) {
    errors.push("amount must be a non-negative number");
  }

  if (!["income", "expense"].includes(type)) {
    errors.push("type must be 'income' or 'expense'");
  }

  const validCategories = [
    "salary",
    "freelance",
    "food",
    "transport",
    "entertainment",
    "shopping",
    "bills",
    "health",
    "education",
    "other",
  ];

  if (!validCategories.includes(category)) {
    errors.push("category is invalid");
  }

  if (!date || typeof date !== "string" || Number.isNaN(Date.parse(date))) {
    errors.push("date must be a valid ISO date string (YYYY-MM-DD)");
  }

  return { errors, value: { description, amount: numAmount, type, category, date } };
}

export async function listTransactions(req, res) {
  try {
    const transactions = await getAllTransactions(req.user.id);
    res.json(transactions);
  } catch (err) {
    console.error("Error fetching transactions", err);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
}

export async function addTransaction(req, res) {
  const { errors, value } = validateTransactionPayload(req.body);
  if (errors.length) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  try {
    const created = await createTransaction(req.user.id, value);
    res.status(201).json(created);
  } catch (err) {
    console.error("Error creating transaction", err);
    res.status(500).json({ message: "Failed to create transaction" });
  }
}

export async function deleteTransaction(req, res) {
  const { id } = req.params;
  if (!id || Number.isNaN(Number(id))) {
    return res.status(400).json({ message: "Invalid id" });
  }

  try {
    const { affectedRows } = await deleteTransactionById(id, req.user.id);
    if (affectedRows === 0) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    return res.status(200).json({ deleted: true, id });
  } catch (err) {
    console.error("Error deleting transaction", err);
    return res.status(500).json({ message: "Failed to delete transaction" });
  }
}

