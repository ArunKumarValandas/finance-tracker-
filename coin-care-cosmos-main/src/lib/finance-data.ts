export type TransactionType = "income" | "expense";

export type Category =
  | "salary"
  | "freelance"
  | "food"
  | "transport"
  | "entertainment"
  | "shopping"
  | "bills"
  | "health"
  | "education"
  | "other";

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
}

export const categoryLabels: Record<Category, string> = {
  salary: "Salary",
  freelance: "Freelance",
  food: "Food & Dining",
  transport: "Transport",
  entertainment: "Entertainment",
  shopping: "Shopping",
  bills: "Bills & Utilities",
  health: "Health",
  education: "Education",
  other: "Other",
};

export const categoryIcons: Record<Category, string> = {
  salary: "💰",
  freelance: "💻",
  food: "🍕",
  transport: "🚗",
  entertainment: "🎬",
  shopping: "🛍️",
  bills: "📄",
  health: "🏥",
  education: "📚",
  other: "📌",
};

export const sampleTransactions: Transaction[] = [
  { id: "1", description: "Monthly Salary", amount: 5200, type: "income", category: "salary", date: "2026-03-01" },
  { id: "2", description: "Grocery Store", amount: 85.40, type: "expense", category: "food", date: "2026-03-02" },
  { id: "3", description: "Netflix Subscription", amount: 15.99, type: "expense", category: "entertainment", date: "2026-03-03" },
  { id: "4", description: "Gas Station", amount: 52.00, type: "expense", category: "transport", date: "2026-03-04" },
  { id: "5", description: "Freelance Project", amount: 1200, type: "income", category: "freelance", date: "2026-03-05" },
  { id: "6", description: "Electric Bill", amount: 120.00, type: "expense", category: "bills", date: "2026-03-06" },
  { id: "7", description: "New Sneakers", amount: 89.99, type: "expense", category: "shopping", date: "2026-03-07" },
  { id: "8", description: "Dentist Visit", amount: 150.00, type: "expense", category: "health", date: "2026-03-08" },
  { id: "9", description: "Online Course", amount: 49.99, type: "expense", category: "education", date: "2026-03-09" },
  { id: "10", description: "Restaurant Dinner", amount: 65.00, type: "expense", category: "food", date: "2026-03-10" },
];
