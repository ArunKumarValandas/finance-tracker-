import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { Transaction } from "@/lib/finance-data";
import SummaryCard from "@/components/SummaryCard";
import TransactionList from "@/components/TransactionList";
import SpendingChart from "@/components/SpendingChart";
import AddTransactionDialog from "@/components/AddTransactionDialog";
import { getToken, clearToken } from "@/lib/authStorage";
import { useNavigate, Link } from "react-router-dom";

const API_BASE_URL = "http://localhost:4000/api";

const Index = () => {
  const navigate = useNavigate();
  const [token, setTokenState] = useState<string | null>(getToken());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/transactions`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) {
          if (res.status === 401) {
            clearToken();
            setTokenState(null);
            navigate("/login");
            return;
          }
          throw new Error("Failed to fetch transactions");
        }
        const data: Transaction[] = await res.json();
        if (Array.isArray(data)) {
          setTransactions(data);
        } else {
          throw new Error("Invalid transactions response from server");
        }
      } catch (err) {
        console.error(err);
        setError("Unable to load transactions from the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [token, navigate]);

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const inc = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const exp = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { totalIncome: inc, totalExpenses: exp, balance: inc - exp };
  }, [transactions]);

  const handleAdd = async (tx: Transaction) => {
    try {
      const res = await fetch(`${API_BASE_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          description: tx.description,
          amount: tx.amount,
          type: tx.type,
          category: tx.category,
          date: tx.date,
        }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          clearToken();
          setTokenState(null);
          navigate("/login");
          return;
        }
        throw new Error("Failed to save transaction");
      }

      const saved: Transaction = await res.json();
      setTransactions((prev) => [saved, ...prev]);
    } catch (err) {
      console.error(err);
      setError("Failed to save transaction.");
    }
  };

  const handleDelete = async (id: string) => {
    // Simple confirmation; avoids accidental deletes.
    const ok = window.confirm("Delete this transaction? This cannot be undone.");
    if (!ok) return;

    try {
      const res = await fetch(`${API_BASE_URL}/transactions/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          clearToken();
          setTokenState(null);
          navigate("/login");
          return;
        }
        throw new Error("Failed to delete transaction");
      }

      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete transaction.");
    }
  };

  const handleLogout = () => {
    clearToken();
    setTokenState(null);
    setTransactions([]);
    navigate("/login");
  };

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  if (!token) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-lg border border-border bg-card p-6">
          <h2 className="text-xl font-semibold font-display">Login required</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Please login or register to save and view your transactions.
          </p>
          <div className="mt-5 flex gap-3">
            <Link to="/login" className="flex-1 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground h-10">
              Login
            </Link>
            <Link to="/register" className="flex-1 inline-flex items-center justify-center rounded-md border border-border bg-background h-10">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* subtle background glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,hsl(var(--primary)/0.22),transparent_45%)] opacity-80" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,hsl(var(--success)/0.12),transparent_45%)] opacity-70" />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center justify-between w-full gap-6">
            <div>
              <h1 className="text-3xl font-bold font-display tracking-tight">Finance Tracker</h1>
              <p className="text-muted-foreground text-sm mt-1">Keep your money in check.</p>
            </div>
            <div className="flex items-center gap-3">
              <AddTransactionDialog onAdd={handleAdd} />
              <button
                type="button"
                onClick={handleLogout}
                className="h-10 px-3 rounded-md border border-border bg-background hover:bg-secondary/50"
              >
                Logout
              </button>
            </div>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <SummaryCard
            title="Balance"
            value={`₹${balance.toFixed(2)}`}
            icon={<Wallet className="h-5 w-5" />}
            delay={0}
          />
          <SummaryCard
            title="Income"
            value={`₹${totalIncome.toFixed(2)}`}
            icon={<TrendingUp className="h-5 w-5" />}
            variant="income"
            delay={0.1}
          />
          <SummaryCard
            title="Expenses"
            value={`₹${totalExpenses.toFixed(2)}`}
            icon={<TrendingDown className="h-5 w-5" />}
            variant="expense"
            delay={0.2}
          />
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transactions */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold font-display">Recent Transactions</h2>
              <span className="text-xs text-muted-foreground">
                {loading ? "Loading..." : `${transactions.length} total`}
              </span>
            </div>
            {error && <p className="mb-2 text-xs text-destructive">{error}</p>}
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-[72px] rounded-lg border border-border bg-card p-4 animate-pulse"
                  />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="rounded-lg border border-border bg-card p-6 text-center">
                <p className="text-sm font-medium">No transactions yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add your first income or expense to see your balance.
                </p>
              </div>
            ) : (
              <TransactionList transactions={sorted} onDelete={handleDelete} />
            )}
          </div>

          {/* Chart */}
          <div>
            <h2 className="text-lg font-semibold font-display mb-4">Spending Breakdown</h2>
            <div className="rounded-lg border border-border bg-card p-4">
              <SpendingChart transactions={transactions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
