import { motion } from "framer-motion";
import { Transaction, categoryIcons, categoryLabels } from "@/lib/finance-data";
import { format, parseISO } from "date-fns";
import { Trash2 } from "lucide-react";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

const TransactionList = ({ transactions, onDelete }: TransactionListProps) => {
  return (
    <div className="space-y-2">
      {transactions.map((tx, i) => (
        <motion.div
          key={tx.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: i * 0.04 }}
          className="flex items-center justify-between rounded-lg border border-border bg-card p-4 hover:bg-secondary/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">{categoryIcons[tx.category]}</span>
            <div>
              <p className="text-sm font-medium">{tx.description}</p>
              <p className="text-xs text-muted-foreground">
                {categoryLabels[tx.category]} · {format(parseISO(tx.date), "MMM d")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p
              className={`text-sm font-semibold font-display ${
                tx.type === "income" ? "text-success" : "text-destructive"
              }`}
            >
              {tx.type === "income" ? "+" : "-"}₹{tx.amount.toFixed(2)}
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs rounded-md border border-border px-2 py-1.5 text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors"
              onClick={() => onDelete(tx.id)}
              aria-label={`Delete transaction ${tx.description}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default TransactionList;
