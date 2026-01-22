'use client';

import { useState, useEffect } from 'react';
import { SavingsGoal, SavingsContribution } from '@/types';
import { formatCurrency, parseCurrencyInput } from '@/lib/currency';

interface SavingsProps {
  goals: SavingsGoal[];
  contributions: SavingsContribution[];
  currentPeriod: string;
  onAddGoal: (goal: Omit<SavingsGoal, 'id' | 'order'>) => void;
  onUpdateGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  onDeleteGoal: (id: string) => void;
  onAddContribution: (contribution: Omit<SavingsContribution, 'id'>) => void;
  onDeleteContribution: (id: string) => void;
}

export default function Savings({
  goals,
  contributions,
  currentPeriod,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onAddContribution,
  onDeleteContribution,
}: SavingsProps) {
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalMonthlyTarget, setNewGoalMonthlyTarget] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [addingToGoal, setAddingToGoal] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState('');

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleAddGoal = () => {
    if (!newGoalName.trim() || !newGoalTarget) return;
    
    const target = parseCurrencyInput(newGoalTarget);
    const monthlyTarget = newGoalMonthlyTarget ? parseCurrencyInput(newGoalMonthlyTarget) : undefined;
    
    if (target === 0) return;

    onAddGoal({
      name: newGoalName.trim(),
      targetAmount: target,
      monthlyTarget,
    });

    setNewGoalName('');
    setNewGoalTarget('');
    setNewGoalMonthlyTarget('');
    setIsAddingGoal(false);
  };

  const handleAddSavings = (goalId: string) => {
    if (!addAmount) return;
    
    const amount = parseCurrencyInput(addAmount);
    if (amount === 0) return;

    onAddContribution({
      goalId,
      amount,
      date: new Date().toISOString().split('T')[0],
      period: currentPeriod,
      source: 'manual',
    });

    setAddAmount('');
    setAddingToGoal(null);
  };

  const sortedGoals = [...goals].sort((a, b) => a.order - b.order);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-accent-900 mb-2">Savings</h1>
        <p className="text-accent-600">Track your progress toward your savings goals</p>
        <div className="h-1 w-24 bg-gradient-to-r from-primary-400 to-primary-300 rounded-full mt-3"></div>
      </div>

      {isAddingGoal ? (
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-accent-900 mb-4">Add New Goal</h2>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Goal name (e.g., Apto, Trip)"
              value={newGoalName}
              onChange={(e) => setNewGoalName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const targetInput = e.currentTarget.parentElement?.querySelector('input[type="text"]:nth-of-type(2)') as HTMLInputElement;
                  targetInput?.focus();
                }
              }}
              className="input-field"
              autoFocus
            />
            <input
              type="text"
              placeholder="Target amount"
              value={newGoalTarget}
              onChange={(e) => setNewGoalTarget(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const monthlyInput = e.currentTarget.parentElement?.querySelector('input[type="text"]:nth-of-type(3)') as HTMLInputElement;
                  monthlyInput?.focus();
                }
              }}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Monthly target (optional)"
              value={newGoalMonthlyTarget}
              onChange={(e) => setNewGoalMonthlyTarget(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddGoal();
                if (e.key === 'Escape') {
                  setIsAddingGoal(false);
                  setNewGoalName('');
                  setNewGoalTarget('');
                  setNewGoalMonthlyTarget('');
                }
              }}
              className="input-field"
            />
            <div className="flex gap-2">
              <button onClick={handleAddGoal} className="btn-success">
                Save
              </button>
              <button
                onClick={() => {
                  setIsAddingGoal(false);
                  setNewGoalName('');
                  setNewGoalTarget('');
                  setNewGoalMonthlyTarget('');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingGoal(true)}
          className="btn-primary mb-6 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add New Goal
        </button>
      )}

      <div className="space-y-4">
        {!isMounted ? (
          <div className="card text-center py-8 text-accent-400">
            Loading savings goals...
          </div>
        ) : sortedGoals.length === 0 ? (
          <div className="card text-center py-8 text-accent-400">
            No savings goals yet. Click "Add New Goal" to get started.
          </div>
        ) : (
          sortedGoals.map((goal) => {
            const goalContributions = contributions.filter(c => c.goalId === goal.id);
            const totalSaved = goalContributions.reduce((sum, c) => sum + c.amount, 0);
            const remaining = Math.max(0, goal.targetAmount - totalSaved);
            const progress = goal.targetAmount > 0 ? (totalSaved / goal.targetAmount) * 100 : 0;
            const isAdding = addingToGoal === goal.id;

            return (
              <div key={goal.id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-accent-900 mb-1">{goal.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-accent-600">
                      <span>Target: <span className="font-semibold text-accent-800">{formatCurrency(goal.targetAmount)}</span></span>
                      {goal.monthlyTarget && (
                        <span>Monthly: <span className="font-semibold text-accent-800">{formatCurrency(goal.monthlyTarget)}</span></span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (isAdding) {
                          setAddingToGoal(null);
                          setAddAmount('');
                        } else {
                          setAddingToGoal(goal.id);
                          setAddAmount('');
                        }
                      }}
                      className="px-3 py-1.5 text-xs bg-primary-400 text-white rounded-lg hover:bg-primary-500 active:scale-95 transition-all duration-200"
                    >
                      {isAdding ? 'Cancel' : '+ Add'}
                    </button>
                    <button
                      onClick={() => onDeleteGoal(goal.id)}
                      className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 active:scale-95 transition-all duration-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isAdding && (
                  <div className="mb-4 p-3 bg-gradient-to-br from-primary-50 to-white rounded-lg border-2 border-primary-200">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Amount"
                        value={addAmount}
                        onChange={(e) => setAddAmount(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddSavings(goal.id);
                          if (e.key === 'Escape') {
                            setAddingToGoal(null);
                            setAddAmount('');
                          }
                        }}
                        className="input-field flex-1"
                        autoFocus
                      />
                      <button
                        onClick={() => handleAddSavings(goal.id)}
                        className="btn-success"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-accent-600">Total saved:</span>
                    <span className="text-lg font-bold text-primary-600">{formatCurrency(totalSaved)}</span>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-accent-500">Progress</span>
                      <span className="text-xs font-semibold text-accent-700">{progress.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-accent-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          progress >= 100
                            ? 'bg-green-500'
                            : progress >= 75
                            ? 'bg-primary-400'
                            : progress >= 50
                            ? 'bg-yellow-400'
                            : 'bg-orange-400'
                        }`}
                        style={{ width: `${Math.min(100, progress)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-accent-200">
                    <span className="text-sm text-accent-600">Remaining:</span>
                    <span className={`text-sm font-semibold ${remaining === 0 ? 'text-green-600' : 'text-accent-800'}`}>
                      {formatCurrency(remaining)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
