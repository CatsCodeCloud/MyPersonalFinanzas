'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Savings from '@/components/Savings';
import { useSavingsData } from '@/hooks/useSavingsData';
import { getCurrentPeriod } from '@/lib/date';

export default function SavingsPage() {
  const [period] = useState(() => {
    if (typeof window === 'undefined') {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-15`;
    }
    return getCurrentPeriod();
  });

  const {
    goals,
    contributions,
    addGoal,
    updateGoal,
    deleteGoal,
    addContribution,
    deleteContribution,
  } = useSavingsData();

  return (
    <div className="flex min-h-screen bg-accent-50">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="opacity-0 animate-[fadeIn_0.3s_ease-in-out_forwards]">
          <Savings
            goals={goals}
            contributions={contributions}
            currentPeriod={period}
            onAddGoal={addGoal}
            onUpdateGoal={updateGoal}
            onDeleteGoal={deleteGoal}
            onAddContribution={addContribution}
            onDeleteContribution={deleteContribution}
          />
        </div>
      </main>
    </div>
  );
}
