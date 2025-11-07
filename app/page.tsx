'use client';

import { useState, useEffect } from 'react';
import { Expense, ExpenseFilters } from '@/lib/types';
import { storageService } from '@/lib/storage';
import { filterExpenses, calculateSummary } from '@/lib/utils';
import Dashboard from '@/components/Dashboard';
import ExpenseList from '@/components/ExpenseList';
import ExpenseForm from '@/components/ExpenseForm';
import FilterPanel from '@/components/FilterPanel';

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<ExpenseFilters>({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const loadedExpenses = storageService.getExpenses();
    setExpenses(loadedExpenses);
    setFilteredExpenses(loadedExpenses);
  }, []);

  useEffect(() => {
    const filtered = filterExpenses(expenses, filters);
    setFilteredExpenses(filtered);
  }, [expenses, filters]);

  const handleAddExpense = (expense: Expense) => {
    storageService.addExpense(expense);
    setExpenses([...expenses, expense]);
    setIsFormOpen(false);
  };

  const handleUpdateExpense = (expense: Expense) => {
    storageService.updateExpense(expense.id, expense);
    setExpenses(expenses.map(e => e.id === expense.id ? expense : e));
    setEditingExpense(null);
    setIsFormOpen(false);
  };

  const handleDeleteExpense = (id: string) => {
    if (confirm('Are you sure you want to delete this expense?')) {
      storageService.deleteExpense(id);
      setExpenses(expenses.filter(e => e.id !== id));
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingExpense(null);
  };

  const summary = calculateSummary(filteredExpenses);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Expense Manager</h1>
            <div className="flex gap-3">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {isFilterOpen ? 'Hide Filters' : 'Show Filters'}
              </button>
              <button
                onClick={() => setIsFormOpen(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                + Add Expense
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Dashboard summary={summary} />

        {isFilterOpen && (
          <div className="mb-6">
            <FilterPanel filters={filters} onFiltersChange={setFilters} />
          </div>
        )}

        <ExpenseList
          expenses={filteredExpenses}
          onEdit={handleEditExpense}
          onDelete={handleDeleteExpense}
        />
      </main>

      {isFormOpen && (
        <ExpenseForm
          expense={editingExpense}
          onSave={editingExpense ? handleUpdateExpense : handleAddExpense}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}
