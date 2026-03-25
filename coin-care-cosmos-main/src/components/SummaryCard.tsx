import { motion } from "framer-motion";
import { ReactNode } from "react";

interface SummaryCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  trend?: string;
  variant?: "default" | "income" | "expense";
  delay?: number;
}

const SummaryCard = ({ title, value, icon, trend, variant = "default", delay = 0 }: SummaryCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`rounded-lg border border-border bg-card p-5 ${
        variant === "income"
          ? "border-l-4 border-l-success"
          : variant === "expense"
          ? "border-l-4 border-l-destructive"
          : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground font-body">{title}</p>
        <span className="text-muted-foreground">{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold font-display">{value}</p>
      {trend && <p className="mt-1 text-xs text-muted-foreground">{trend}</p>}
    </motion.div>
  );
};

export default SummaryCard;
