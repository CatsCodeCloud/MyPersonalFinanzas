'use client';

import { useState, useEffect } from 'react';
import { getCurrentPeriod, PeriodFormat } from '@/lib/date';
import { calculateSummary } from '@/lib/summary';
import { useMonthData } from '@/hooks/useMonthData';
import { useSavingsData } from '@/hooks/useSavingsData';
import Sidebar from '@/components/Sidebar';
import PeriodSelector from '@/components/PeriodSelector';
import ExportImport from '@/components/ExportImport';
import FixedPayments from '@/components/FixedPayments';
import ExpenseBuckets from '@/components/ExpenseBuckets';
import Summary from '@/components/Summary';
import SalaryHeader from '@/components/SalaryHeader';
import SavingsSuggestionsCard from '@/components/SavingsSuggestionsCard';

export default function OverviewPage() {
  const [period, setPeriod] = useState<PeriodFormat>(() => {
    // During SSR, return a default period to avoid hydration mismatch
    if (typeof window === 'undefined') {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-15`;
    }
    return getCurrentPeriod();
  });

  // Update to actual current period after mount
  useEffect(() => {
    setPeriod(getCurrentPeriod());
  }, []);

  const {
    data,
    bucketConfigs,
    addFixedPayment,
    updateFixedPayment,
    deleteFixedPayment,
    addExpense,
    updateExpense,
    deleteExpense,
    moveExpense,
    updateMonthlyLimit,
    updateSalary,
    toggleFixedPaymentPaid,
    updateBucketPayment,
    addBucketPayment,
    getPreviousMonthExpenses,
    exportData,
    importData,
  } = useMonthData(period);

  const { goals: savingsGoals, contributions: savingsContributions, addContribution } = useSavingsData();

  const summary = calculateSummary(data, bucketConfigs, savingsContributions);
  const previousMonthExpenses = getPreviousMonthExpenses(period);

  const handleSaveNow = (goalId: string, amount: number) => {
    addContribution({
      goalId,
      amount,
      date: new Date().toISOString().split('T')[0],
      period,
      source: 'manual',
    });
  };

  return (
    <div className="flex min-h-screen bg-accent-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-64 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto animate-fade-in">
          <div className="mb-6 animate-slide-down">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex-1">
                <h1 className="text-4xl sm:text-5xl font-bold text-accent-900 mb-2">
                  Overview
                </h1>
                <div className="h-1 w-24 bg-gradient-to-r from-primary-400 to-primary-300 rounded-full"></div>
              </div>
              <div className="flex items-center gap-4 pt-2">
                <PeriodSelector period={period} onPeriodChange={setPeriod} variant="lightweight" />
                <ExportImport onExport={exportData} onImport={importData} />
              </div>
            </div>
          </div>

          {/* Main Grid: Desktop 2-column layout (30% left, 70% right) */}
          <div className="grid grid-cols-1 lg:grid-cols-[30%_1fr] gap-6">
            {/* LEFT COLUMN: Bills and Summary stacked */}
            <div className="lg:col-span-1 space-y-6 order-3 lg:order-1">
              <FixedPayments
                currentPeriod={period}
                fixedPayments={data.fixedPayments ?? []}
                paidFixedPayments={data.paidFixedPayments ?? []}
                bucketPayments={data.bucketPayments ?? []}
                previousMonthExpenses={previousMonthExpenses}
                bucketConfigs={bucketConfigs}
                plannedRecurringTotal={summary.plannedRecurringTotal}
                paidRecurringTotal={summary.paidRecurringTotal}
                remainingRecurringTotal={summary.remainingRecurringTotal}
                onAddFixedPayment={addFixedPayment}
                onUpdateFixedPayment={updateFixedPayment}
                onDeleteFixedPayment={deleteFixedPayment}
                onToggleFixedPaymentPaid={toggleFixedPaymentPaid}
                onUpdateBucketPayment={updateBucketPayment}
                onAddBucketPayment={addBucketPayment}
              />
              <div className="order-5 lg:order-2">
                <Summary
                  summary={summary}
                  bucketConfigs={bucketConfigs}
                  onUpdateLimit={updateMonthlyLimit}
                />
              </div>
            </div>

            {/* RIGHT COLUMN: Top row (Savings + Salary), then Expenses */}
            <div className="lg:col-span-1 space-y-6 order-4 lg:order-2">
              {/* Top row: Suggested Savings and Monthly Salary side-by-side, same height */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="lg:col-span-1 order-2 lg:order-1 h-full">
                  <SavingsSuggestionsCard
                    goals={savingsGoals}
                    contributions={savingsContributions}
                    currentPeriod={period}
                    onSaveNow={handleSaveNow}
                  />
                </div>
                <div className="lg:col-span-1 order-1 lg:order-2 h-full">
                  <SalaryHeader
                    salary={summary.salary}
                    grandTotal={summary.grandTotal}
                    onUpdateSalary={updateSalary}
                  />
                </div>
              </div>

              {/* Current Month Expenses: Full width of right column */}
              <div className="order-4 lg:order-3">
                <ExpenseBuckets
                  expenses={data.expenses}
                  bucketConfigs={bucketConfigs}
                  onAdd={addExpense}
                  onUpdate={updateExpense}
                  onDelete={deleteExpense}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
