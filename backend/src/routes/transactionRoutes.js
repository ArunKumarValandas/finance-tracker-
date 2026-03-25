import { Router } from "express";
import { addTransaction, deleteTransaction, listTransactions } from "../controllers/transactionController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", requireAuth, listTransactions);
router.post("/", requireAuth, addTransaction);
router.delete("/:id", requireAuth, deleteTransaction);

export default router;

