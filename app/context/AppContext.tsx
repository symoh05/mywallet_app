import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Transaction {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
  icon: string;
  iconColor: string;
  textColor: string;
}

interface AppContextType {
  userName: string;
  setUserName: (name: string) => void;
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userName, setUserName] = useState('User');
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 1, title: "Fuel", category: "Transportation", amount: -2500, date: "Today", type: "expense", icon: "car-sport", iconColor: "#fee2e2", textColor: "#dc3545" },
    { id: 2, title: "Salary", category: "Income", amount: 50000, date: "2 days ago", type: "income", icon: "cash", iconColor: "#dcfce7", textColor: "#16a34a" },
    { id: 3, title: "Groceries", category: "Food & Drinks", amount: -4270, date: "3 days ago", type: "expense", icon: "fast-food", iconColor: "#fef3c7", textColor: "#d97706" },
    { id: 4, title: "Freelance", category: "Income", amount: 2000, date: "4 days ago", type: "income", icon: "laptop", iconColor: "#dbeafe", textColor: "#2563eb" }
  ]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = {
      ...transaction,
      id: Date.now(), // Simple ID generation
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const deleteTransaction = (id: number) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return (
    <AppContext.Provider value={{
      userName,
      setUserName,
      transactions,
      addTransaction,
      deleteTransaction
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};