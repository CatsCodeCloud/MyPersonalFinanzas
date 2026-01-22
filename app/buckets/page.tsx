'use client';

import { useState } from 'react';
import { useMonthData } from '@/hooks/useMonthData';
import Sidebar from '@/components/Sidebar';
import BucketManagement from '@/components/BucketManagement';
import { getCurrentPeriod } from '@/lib/date';

export default function BucketsPage() {
  const [period] = useState(() => {
    // We need to initialize with a period for the hook, but we don't actually use period data here
    return getCurrentPeriod();
  });

  const {
    bucketConfigs,
    addBucketConfig,
    updateBucketConfig,
    deleteBucketConfig,
    reorderBucketConfigs,
  } = useMonthData(period);

  return (
    <div className="flex min-h-screen bg-accent-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-64 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="opacity-0 animate-[fadeIn_0.3s_ease-in-out_forwards]">
          <BucketManagement
            buckets={bucketConfigs}
            onAdd={addBucketConfig}
            onUpdate={updateBucketConfig}
            onDelete={deleteBucketConfig}
            onReorder={reorderBucketConfigs}
          />
        </div>
      </main>
    </div>
  );
}
