import { useState, useEffect, useCallback } from 'react';
import { MonthData, FixedPayment, Expense, ExpenseBucket, BucketPayment, BucketConfig } from '@/types';
import { getCurrentPeriod, isValidPeriod, getPreviousPeriod, PeriodFormat, migrateMonthToPeriod } from '@/lib/date';
import { loadSettings } from '@/lib/settings';

const STORAGE_PREFIX = 'monthData:';
const RECURRING_PAYMENTS_KEY = 'recurringPayments';
const DEFAULT_SALARY_KEY = 'defaultSalary';
const BUCKET_CONFIGS_KEY = 'bucketConfigs';

// Default buckets for migration
const DEFAULT_BUCKETS: BucketConfig[] = [
  { id: 'rappi', name: 'Rappi', type: 'credit_card', paymentDay: 15, order: 0 },
  { id: 'colpatria', name: 'Colpatria', type: 'credit_card', paymentDay: 10, order: 1 },
  { id: 'falabella', name: 'Falabella', type: 'credit_card', paymentDay: 20, order: 2 },
  { id: 'lulobank', name: 'Lulo Bank', type: 'credit_card', paymentDay: 5, order: 3 },
  { id: 'savings', name: 'Savings', type: 'cash', order: 4 },
  { id: 'cash', name: 'Cash', type: 'cash', order: 5 },
];

function getStorageKey(period: string): string {
  return `${STORAGE_PREFIX}${period}`;
}

// Migrate old month format (YYYY-MM) to period format (YYYY-MM-DD)
function migrateStorageKey(oldKey: string): string {
  if (!oldKey.startsWith(STORAGE_PREFIX)) return oldKey;
  const oldMonth = oldKey.replace(STORAGE_PREFIX, '');
  // Check if it's old format (YYYY-MM)
  if (/^\d{4}-\d{2}$/.test(oldMonth)) {
    const settings = loadSettings();
    const newPeriod = migrateMonthToPeriod(oldMonth, settings.periodStartDay);
    return getStorageKey(newPeriod);
  }
  return oldKey;
}

function loadRecurringPayments(): FixedPayment[] {
  if (typeof window === 'undefined') return [];
  
  const stored = localStorage.getItem(RECURRING_PAYMENTS_KEY);
  if (!stored) return [];
  
  try {
    return JSON.parse(stored) as FixedPayment[];
  } catch {
    return [];
  }
}

function saveRecurringPayments(payments: FixedPayment[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(RECURRING_PAYMENTS_KEY, JSON.stringify(payments));
}

function loadDefaultSalary(): number {
  if (typeof window === 'undefined') return 0;
  
  const stored = localStorage.getItem(DEFAULT_SALARY_KEY);
  if (!stored) return 0;
  
  try {
    return parseInt(stored, 10) || 0;
  } catch {
    return 0;
  }
}

function saveDefaultSalary(salary: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DEFAULT_SALARY_KEY, salary.toString());
}

function loadBucketConfigs(): BucketConfig[] {
  if (typeof window === 'undefined') return DEFAULT_BUCKETS;
  
  const stored = localStorage.getItem(BUCKET_CONFIGS_KEY);
  if (!stored) {
    // First time - save defaults
    saveBucketConfigs(DEFAULT_BUCKETS);
    return DEFAULT_BUCKETS;
  }
  
  try {
    return JSON.parse(stored) as BucketConfig[];
  } catch {
    return DEFAULT_BUCKETS;
  }
}

function saveBucketConfigs(configs: BucketConfig[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(BUCKET_CONFIGS_KEY, JSON.stringify(configs));
}

function getMostRecentSalary(period: PeriodFormat): number {
  if (typeof window === 'undefined') return 0;
  
  // Try to find salary from previous periods
  let checkPeriod = period;
  
  // Check last 12 periods
  for (let i = 0; i < 12; i++) {
    const key = getStorageKey(checkPeriod);
    const stored = localStorage.getItem(key);
    
    if (stored) {
      try {
        const monthData = JSON.parse(stored) as MonthData;
        if (monthData.salary && monthData.salary > 0) {
          return monthData.salary;
        }
      } catch {
        // Continue to next period
      }
    }
    
    // Try previous period
    checkPeriod = getPreviousPeriod(checkPeriod);
  }
  
  // Fallback to default salary
  return loadDefaultSalary();
}

function getInitialMonthData(period: string): MonthData {
  return {
    month: period,
    expenses: [],
    bucketPayments: [],
    paidFixedPayments: [],
    salary: 0,
    monthlyLimit: 0,
  };
}

function loadMonthData(period: string): MonthData {
  if (typeof window === 'undefined') {
    return getInitialMonthData(period);
  }

  const key = getStorageKey(period);
  let stored = localStorage.getItem(key);
  
  // Try to migrate old format if not found
  if (!stored) {
    // Check for old month format data and migrate
    const settings = loadSettings();
    const oldMonthFormat = period.split('-').slice(0, 2).join('-'); // Get YYYY-MM from YYYY-MM-DD
    const oldKey = `${STORAGE_PREFIX}${oldMonthFormat}`;
    const oldStored = localStorage.getItem(oldKey);
    if (oldStored) {
      // Migrate old data to new period format
      try {
        const oldData = JSON.parse(oldStored) as MonthData;
        oldData.month = period;
        localStorage.setItem(key, JSON.stringify(oldData));
        // Optionally remove old key (or keep for backup)
        // localStorage.removeItem(oldKey);
        stored = JSON.stringify(oldData);
      } catch {
        // Migration failed, continue with new period
      }
    }
  }
  
  if (!stored) {
    const initial = getInitialMonthData(period);
    // Use most recent salary if available
    const mostRecentSalary = getMostRecentSalary(period);
    if (mostRecentSalary > 0) {
      initial.salary = mostRecentSalary;
    }
    // Auto-create period in localStorage
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(stored) as MonthData & { fixedPayments?: FixedPayment[] };
    // Migrate old data format
    if (!parsed.bucketPayments) {
      parsed.bucketPayments = [];
    }
    if (!parsed.paidFixedPayments) {
      parsed.paidFixedPayments = [];
    }
    if (parsed.salary === undefined || parsed.salary === 0) {
      // Use most recent salary if this period doesn't have one set
      const mostRecentSalary = getMostRecentSalary(period);
      if (mostRecentSalary > 0) {
        parsed.salary = mostRecentSalary;
      } else {
        parsed.salary = 0;
      }
    }
    // Migrate old fixedPayments from period data to global recurring payments
    if (parsed.fixedPayments && parsed.fixedPayments.length > 0) {
      const existingRecurring = loadRecurringPayments();
      const existingIds = new Set(existingRecurring.map(p => p.id));
      const newRecurring = parsed.fixedPayments.filter(p => !existingIds.has(p.id));
      if (newRecurring.length > 0) {
        saveRecurringPayments([...existingRecurring, ...newRecurring]);
      }
      // Remove fixedPayments from period data
      delete (parsed as any).fixedPayments;
    }
    return parsed as MonthData;
  } catch {
    return getInitialMonthData(period);
  }
}

function saveMonthData(data: MonthData): void {
  if (typeof window === 'undefined') return;
  
  const key = getStorageKey(data.month);
  localStorage.setItem(key, JSON.stringify(data));
}

export function useMonthData(period: PeriodFormat) {
  const [data, setData] = useState<MonthData>(() => {
    const monthData = loadMonthData(period);
    return monthData;
  });
  const [recurringPayments, setRecurringPayments] = useState<FixedPayment[]>(() => loadRecurringPayments());
  const [bucketConfigs, setBucketConfigs] = useState<BucketConfig[]>(() => loadBucketConfigs());

  // Reload data when period changes
  useEffect(() => {
    if (!isValidPeriod(period)) return;
    const loaded = loadMonthData(period);
    setData(loaded);
  }, [period]);

  // Load recurring payments and bucket configs on mount
  useEffect(() => {
    setRecurringPayments(loadRecurringPayments());
    setBucketConfigs(loadBucketConfigs());
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (!isValidPeriod(period)) return;
    saveMonthData(data);
  }, [data, period]);

  const addFixedPayment = useCallback((payment: Omit<FixedPayment, 'id'>) => {
    const newPayment: FixedPayment = {
      ...payment,
      id: crypto.randomUUID(),
    };
    const updated = [...recurringPayments, newPayment];
    setRecurringPayments(updated);
    saveRecurringPayments(updated);
  }, [recurringPayments]);

  const updateFixedPayment = useCallback((id: string, updates: Partial<FixedPayment>) => {
    const updated = recurringPayments.map(p =>
      p.id === id ? { ...p, ...updates } : p
    );
    setRecurringPayments(updated);
    saveRecurringPayments(updated);
  }, [recurringPayments]);

  const deleteFixedPayment = useCallback((id: string) => {
    const updated = recurringPayments.filter(p => p.id !== id);
    setRecurringPayments(updated);
    saveRecurringPayments(updated);
    // Also remove from paidFixedPayments in current month
    setData(prev => ({
      ...prev,
      paidFixedPayments: prev.paidFixedPayments.filter(pid => pid !== id),
    }));
  }, [recurringPayments]);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
    };
    setData(prev => ({
      ...prev,
      expenses: [...prev.expenses, newExpense],
    }));
  }, []);

  const updateExpense = useCallback((id: string, updates: Partial<Expense>) => {
    setData(prev => ({
      ...prev,
      expenses: prev.expenses.map(e =>
        e.id === id ? { ...e, ...updates } : e
      ),
    }));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      expenses: prev.expenses.filter(e => e.id !== id),
    }));
  }, []);

  const moveExpense = useCallback((id: string, newBucket: ExpenseBucket) => {
    setData(prev => ({
      ...prev,
      expenses: prev.expenses.map(e =>
        e.id === id ? { ...e, bucket: newBucket } : e
      ),
    }));
  }, []);

  const updateMonthlyLimit = useCallback((limit: number) => {
    setData(prev => ({
      ...prev,
      monthlyLimit: limit,
    }));
  }, []);

  const updateSalary = useCallback((salary: number) => {
    setData(prev => ({
      ...prev,
      salary,
    }));
    // Update default salary for future months
    saveDefaultSalary(salary);
  }, []);

  const toggleFixedPaymentPaid = useCallback((fixedPaymentId: string, paid: boolean) => {
    setData(prev => {
      const paidList = prev.paidFixedPayments || [];
      if (paid) {
        // Add to paid list if not already there
        if (!paidList.includes(fixedPaymentId)) {
          return {
            ...prev,
            paidFixedPayments: [...paidList, fixedPaymentId],
          };
        }
      } else {
        // Remove from paid list
        return {
          ...prev,
          paidFixedPayments: paidList.filter(id => id !== fixedPaymentId),
        };
      }
      return prev;
    });
  }, []);

  const updateBucketPayment = useCallback((id: string, updates: Partial<BucketPayment>) => {
    setData(prev => ({
      ...prev,
      bucketPayments: (prev.bucketPayments || []).map(bp =>
        bp.id === id ? { ...bp, ...updates } : bp
      ),
    }));
  }, []);

  const addBucketPayment = useCallback((payment: Omit<BucketPayment, 'id'>) => {
    const newPayment: BucketPayment = {
      ...payment,
      id: crypto.randomUUID(),
    };
    setData(prev => ({
      ...prev,
      bucketPayments: [...(prev.bucketPayments || []), newPayment],
    }));
  }, []);

  const getPreviousMonthExpenses = useCallback((currentPeriod: PeriodFormat): Partial<Record<ExpenseBucket, number>> => {
    const prevPeriod = getPreviousPeriod(currentPeriod);
    const key = getStorageKey(prevPeriod);
    if (typeof window === 'undefined') return {};
    
    const stored = localStorage.getItem(key);
    if (!stored) return {};
    
    try {
      const prevData = JSON.parse(stored) as MonthData;
      const expensesByBucket: Partial<Record<ExpenseBucket, number>> = {};
      
      prevData.expenses.forEach(expense => {
        if (!expensesByBucket[expense.bucket]) {
          expensesByBucket[expense.bucket] = 0;
        }
        expensesByBucket[expense.bucket]! += expense.amount;
      });
      
      return expensesByBucket;
    } catch {
      return {};
    }
  }, []);

  const exportData = useCallback((): string => {
    return JSON.stringify({
      monthData: data,
      recurringPayments: recurringPayments,
    }, null, 2);
  }, [data, recurringPayments]);

  const importData = useCallback((json: string) => {
    try {
      const imported = JSON.parse(json) as { monthData?: MonthData; recurringPayments?: FixedPayment[] } | MonthData;
      
      // Handle new format with recurringPayments
      if ('recurringPayments' in imported || 'monthData' in imported) {
        const data = imported as { monthData?: MonthData; recurringPayments?: FixedPayment[] };
        if (data.monthData) {
          if (data.monthData.month === period) {
            setData(data.monthData);
            saveMonthData(data.monthData);
          } else {
            throw new Error('Period mismatch');
          }
        }
        if (data.recurringPayments) {
          setRecurringPayments(data.recurringPayments);
          saveRecurringPayments(data.recurringPayments);
        }
      } else {
        // Handle old format (just MonthData)
        const monthData = imported as MonthData;
        if (monthData.month === period) {
          setData(monthData);
          saveMonthData(monthData);
        } else {
          throw new Error('Period mismatch');
        }
      }
    } catch (error) {
      throw new Error('Invalid JSON data');
    }
  }, [period]);

  // Bucket configuration management
  const addBucketConfig = useCallback((config: Omit<BucketConfig, 'id' | 'order'> & { order?: number }) => {
    const newConfig: BucketConfig = {
      ...config,
      id: crypto.randomUUID(),
      order: config.order ?? bucketConfigs.length,
    };
    const updated = [...bucketConfigs, newConfig].sort((a, b) => a.order - b.order);
    setBucketConfigs(updated);
    saveBucketConfigs(updated);
  }, [bucketConfigs]);

  const updateBucketConfig = useCallback((id: string, updates: Partial<BucketConfig>) => {
    const updated = bucketConfigs.map(c =>
      c.id === id ? { ...c, ...updates } : c
    ).sort((a, b) => a.order - b.order);
    setBucketConfigs(updated);
    saveBucketConfigs(updated);
  }, [bucketConfigs]);

  const deleteBucketConfig = useCallback((id: string) => {
    // Don't allow deletion if there are expenses using this bucket
    const hasExpenses = data.expenses.some(e => e.bucket === id);
    if (hasExpenses) {
      throw new Error('Cannot delete bucket with existing expenses');
    }
    const updated = bucketConfigs.filter(c => c.id !== id);
    setBucketConfigs(updated);
    saveBucketConfigs(updated);
  }, [bucketConfigs, data.expenses]);

  const reorderBucketConfigs = useCallback((configs: BucketConfig[]) => {
    const updated = configs.map((c, index) => ({ ...c, order: index }));
    setBucketConfigs(updated);
    saveBucketConfigs(updated);
  }, []);

  // Merge recurring payments with month data
  const dataWithRecurring: MonthData & { fixedPayments: FixedPayment[] } = {
    ...data,
    fixedPayments: recurringPayments,
  };

  return {
    data: dataWithRecurring,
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
    // Bucket management
    addBucketConfig,
    updateBucketConfig,
    deleteBucketConfig,
    reorderBucketConfigs,
  };
}
