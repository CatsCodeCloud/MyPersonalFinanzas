'use client';

import { useState, useMemo } from 'react';
import type { Expense, ExpenseBucket, BucketConfig } from '@/types';
import { formatCurrency } from '@/lib/currency';
import { parseCurrencyInput } from '@/lib/currency';

interface ExpenseBucketsProps {
  expenses: Expense[];
  bucketConfigs: BucketConfig[];
  onAdd: (expense: Omit<Expense, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<Expense>) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseBuckets({
  expenses,
  bucketConfigs,
  onAdd,
  onUpdate,
  onDelete,
}: ExpenseBucketsProps) {
  const sortedBuckets = useMemo(() => {
    return [...bucketConfigs].sort((a, b) => a.order - b.order);
  }, [bucketConfigs]);

  const [activeTab, setActiveTab] = useState<ExpenseBucket>(
    sortedBuckets.length > 0 ? sortedBuckets[0].id : ''
  );

  const bucketMap = useMemo(() => {
    const map = new Map<string, BucketConfig>();
    sortedBuckets.forEach(b => map.set(b.id, b));
    return map;
  }, [sortedBuckets]);

  const expensesByBucket = useMemo(() => {
    const result: Record<string, Expense[]> = {};
    sortedBuckets.forEach(bucket => {
      result[bucket.id] = expenses.filter(e => e.bucket === bucket.id);
    });
    return result;
  }, [expenses, sortedBuckets]);

  return (
    <div className="card">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-accent-900 mb-1">Current Month Expenses</h2>
        <div className="h-0.5 w-12 bg-primary-400 rounded-full"></div>
      </div>

      {sortedBuckets.length === 0 ? (
        <div className="text-center py-8 text-accent-400">
          No buckets configured. Go to Buckets to add your first bucket.
        </div>
      ) : (
        <>
          {/* Mobile: Tabs */}
          <div className="md:hidden mb-4">
            <div className="flex overflow-x-auto space-x-2 pb-2 border-b-2 border-accent-100 scrollbar-hide">
              {sortedBuckets.map((bucket) => {
                const bucketExpenses = expensesByBucket[bucket.id] || [];
                const bucketTotal = bucketExpenses.reduce((sum, e) => sum + e.amount, 0);
                return (
                  <button
                    key={bucket.id}
                    onClick={() => setActiveTab(bucket.id)}
                    className={`px-4 py-2 text-sm whitespace-nowrap rounded-t-lg font-medium transition-all duration-200 ${
                      activeTab === bucket.id
                        ? 'bg-primary-400 text-white shadow-soft'
                        : 'bg-accent-100 text-accent-700 hover:bg-accent-200'
                    }`}
                  >
                    {bucket.name}
                    {bucketExpenses.length > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-white/20 text-xs">
                        {bucketExpenses.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop: Columns, Mobile: Active tab */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedBuckets.map((bucket) => {
              const bucketExpenses = expensesByBucket[bucket.id] || [];
              return (
                <div
                  key={bucket.id}
                  className={`md:block ${activeTab === bucket.id ? 'block' : 'hidden'}`}
                >
                  <ExpenseBucket
                    bucket={bucket.id}
                    label={bucket.name}
                    expenses={bucketExpenses}
                    bucketConfigs={bucketConfigs}
                    onAdd={onAdd}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                  />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

interface ExpenseBucketProps {
  bucket: ExpenseBucket;
  label: string;
  expenses: Expense[];
  bucketConfigs: BucketConfig[];
  onAdd: (expense: Omit<Expense, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<Expense>) => void;
  onDelete: (id: string) => void;
}

function ExpenseBucket({
  bucket,
  label,
  expenses,
  bucketConfigs,
  onAdd,
  onUpdate,
  onDelete,
}: ExpenseBucketProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');

  const handleAdd = () => {
    if (!name.trim() || !amount) return;
    
    const amountNum = parseCurrencyInput(amount);
    if (amountNum === 0) return;

    onAdd({
      name: name.trim(),
      amount: amountNum,
      bucket,
    });

    setAmount('');
    setName('');
    setTimeout(() => {
      const nameInput = document.querySelector(`#bucket-${bucket}-name`) as HTMLInputElement;
      nameInput?.focus();
    }, 0);
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="border-2 border-accent-200 rounded-xl p-3 bg-gradient-to-br from-white to-primary-50/30 hover:border-primary-300 transition-all duration-300">
      <h3 className="font-bold mb-2 text-xs text-accent-800 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-primary-400"></span>
        {label}
      </h3>

      {/* Quick add form - horizontal */}
      <div className="mb-2 flex gap-2">
        <input
          id={`bucket-${bucket}-name`}
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const amountInput = e.currentTarget.parentElement?.querySelector('input[type="text"]:nth-of-type(2)') as HTMLInputElement;
              amountInput?.focus();
            }
          }}
          className="input-field flex-1 min-w-0 text-xs"
        />
        <input
          type="text"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleAdd();
            }
          }}
          className="input-field w-20 flex-shrink-0 text-xs"
        />
      </div>

      {/* Expenses list */}
      <div className="space-y-1 mb-2 max-h-48 overflow-y-auto scrollbar-hide">
        {expenses.map((expense, index) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              bucketConfigs={bucketConfigs}
              onUpdate={onUpdate}
              onDelete={onDelete}
              index={index}
            />
        ))}
        {expenses.length === 0 && (
          <div className="text-center py-2 text-accent-400 text-xs">
            No expenses
          </div>
        )}
      </div>

      {/* Total */}
      <div className="pt-2 border-t border-accent-100 font-semibold text-xs flex justify-between items-center">
        <span className="text-accent-600">Total:</span>
        <span className="text-primary-600">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}

interface ExpenseRowProps {
  expense: Expense;
  bucketConfigs: BucketConfig[];
  onUpdate: (id: string, updates: Partial<Expense>) => void;
  onDelete: (id: string) => void;
  index: number;
}

function ExpenseRow({ expense, bucketConfigs, onUpdate, onDelete, index }: ExpenseRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(expense.name);
  const [amount, setAmount] = useState(expense.amount.toString());

  const handleSave = () => {
    const amountNum = parseCurrencyInput(amount);
    if (name.trim() && amountNum > 0) {
      onUpdate(expense.id, {
        name: name.trim(),
        amount: amountNum,
      });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setName(expense.name);
    setAmount(expense.amount.toString());
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="px-2 py-1 bg-white rounded-lg border-2 border-primary-400 flex gap-2 items-center animate-scale-in">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const amountInput = e.currentTarget.parentElement?.querySelector('input[type="text"]:nth-of-type(2)') as HTMLInputElement;
              amountInput?.focus();
            }
          }}
          className="input-field flex-1 min-w-0 text-xs border-primary-300 focus:border-primary-400"
          autoFocus
        />
        <input
          type="text"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') handleCancel();
          }}
          className="input-field w-20 flex-shrink-0 text-xs border-primary-300 focus:border-primary-400"
        />
        <div className="flex gap-1 flex-shrink-0">
          <button
            onClick={handleSave}
            className="btn-success text-xs px-1.5 py-0.5"
          >
            ✓
          </button>
          <button
            onClick={handleCancel}
            className="btn-secondary text-xs px-1.5 py-0.5"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="px-2 py-1 bg-white rounded-lg border border-accent-200 hover:border-primary-300 hover:shadow-soft flex items-center group text-xs transition-all duration-200 relative"
    >
      <div className="flex items-center gap-2 flex-1 min-w-0 w-full">
        <div className="font-medium truncate text-accent-800 flex-1">{expense.name}</div>
        <div className="text-primary-600 font-semibold whitespace-nowrap flex-shrink-0">{formatCurrency(expense.amount)}</div>
      </div>
      {/* Absolutely positioned overlay for Edit/Delete buttons - appears on hover */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto bg-white/95 backdrop-blur-sm px-1 py-0.5 rounded shadow-sm">
        <button
          onClick={() => setIsEditing(true)}
          className="px-1.5 py-0.5 text-xs bg-primary-400 text-white rounded-lg hover:bg-primary-500 active:scale-95 transition-all duration-200"
          title="Edit"
        >
          ✎
        </button>
        <button
          onClick={() => onDelete(expense.id)}
          className="btn-danger text-xs px-1.5 py-0.5"
          title="Delete"
        >
          ×
        </button>
      </div>
    </div>
  );
}

