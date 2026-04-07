import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Category } from "@/constants/categories";

export interface Transaction {
  id: string;
  amount: number;
  merchant: string;
  date: string;
  source: string;
  rawSms?: string;
  type: "debit" | "credit";
  category: Category;
  created_at: string;
}

interface CategoryTotal {
  category: Category;
  amount: number;
  count: number;
}

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (tx: Transaction) => void;
  addTransactions: (txs: Transaction[]) => void;
  clearAll: () => void;
  isLoading: boolean;
  totalMonthly: number;
  totalToday: number;
  totalWeekly: number;
  recentTransactions: Transaction[];
  filterByDate: (startDate: string, endDate: string) => Transaction[];
  categoryBreakdown: CategoryTotal[];
}

const TransactionContext = createContext<TransactionContextType | undefined>(
  undefined
);

const STORAGE_KEY = "@upitracker_transactions";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function TransactionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setTransactions(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load transactions:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveTransactions = async (txs: Transaction[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(txs));
    } catch (e) {
      console.error("Failed to save transactions:", e);
    }
  };

  const addTransaction = useCallback((tx: Transaction) => {
    setTransactions((prev) => {
      const newList = [tx, ...prev];
      saveTransactions(newList);
      return newList;
    });
  }, []);

  const addTransactions = useCallback((txs: Transaction[]) => {
    setTransactions((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const newTxs = txs.filter((t) => !existingIds.has(t.id));
      if (newTxs.length === 0) return prev;
      const newList = [...newTxs, ...prev].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      saveTransactions(newList);
      return newList;
    });
  }, []);

  const clearAll = useCallback(async () => {
    setTransactions([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);

  const debitTransactions = transactions.filter((t) => t.type === "debit");

  const totalMonthly = debitTransactions
    .filter((t) => new Date(t.date) >= startOfMonth)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalToday = debitTransactions
    .filter((t) => new Date(t.date) >= startOfDay)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalWeekly = debitTransactions
    .filter((t) => new Date(t.date) >= startOfWeek)
    .reduce((sum, t) => sum + t.amount, 0);

  const recentTransactions = transactions.slice(0, 5);

  const filterByDate = useCallback(
    (startDate: string, endDate: string): Transaction[] => {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      return transactions.filter((t) => {
        const d = new Date(t.date);
        return d >= start && d <= end;
      });
    },
    [transactions]
  );

  const categoryBreakdown: CategoryTotal[] = React.useMemo(() => {
    const monthlyDebits = debitTransactions.filter(
      (t) => new Date(t.date) >= startOfMonth
    );
    const map: Record<string, { amount: number; count: number }> = {};
    for (const t of monthlyDebits) {
      const cat = t.category || "other";
      if (!map[cat]) map[cat] = { amount: 0, count: 0 };
      map[cat].amount += t.amount;
      map[cat].count += 1;
    }
    return Object.entries(map)
      .map(([category, data]) => ({
        category: category as Category,
        amount: data.amount,
        count: data.count,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        addTransaction,
        addTransactions,
        clearAll,
        isLoading,
        totalMonthly,
        totalToday,
        totalWeekly,
        recentTransactions,
        filterByDate,
        categoryBreakdown,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionContext);
  if (!ctx)
    throw new Error("useTransactions must be used within TransactionProvider");
  return ctx;
}

export { generateId };
