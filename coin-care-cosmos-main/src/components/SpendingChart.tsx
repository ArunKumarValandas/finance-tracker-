import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Transaction, categoryLabels, Category } from "@/lib/finance-data";
import { motion } from "framer-motion";

interface SpendingChartProps {
  transactions: Transaction[];
}

const COLORS = [
  "hsl(38, 92%, 55%)",
  "hsl(0, 72%, 55%)",
  "hsl(142, 60%, 45%)",
  "hsl(210, 60%, 55%)",
  "hsl(280, 60%, 55%)",
  "hsl(20, 80%, 55%)",
  "hsl(170, 50%, 45%)",
  "hsl(50, 80%, 55%)",
];

const SpendingChart = ({ transactions }: SpendingChartProps) => {
  const expenses = transactions.filter((t) => t.type === "expense");
  const grouped = expenses.reduce<Record<string, number>>((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  const data = Object.entries(grouped)
    .map(([category, amount]) => ({
      name: categoryLabels[category as Category],
      value: Math.round(amount * 100) / 100,
    }))
    .sort((a, b) => b.value - a.value);

  if (data.length === 0) {
    return <p className="text-muted-foreground text-sm text-center py-8">No expenses yet</p>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "hsl(30, 8%, 12%)",
              border: "1px solid hsl(30, 8%, 18%)",
              borderRadius: "8px",
              color: "hsl(40, 20%, 92%)",
              fontSize: "13px",
            }}
            formatter={(value: number) => [`₹${value.toFixed(2)}`, ""]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-3 flex flex-wrap gap-3 justify-center">
        {data.map((item, i) => (
          <div key={item.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            {item.name}
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default SpendingChart;
