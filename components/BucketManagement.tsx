'use client';

import { useState } from 'react';
import { BucketConfig, BucketType } from '@/types';
import { formatCurrency } from '@/lib/currency';
import { parseCurrencyInput } from '@/lib/currency';

interface BucketManagementProps {
  buckets: BucketConfig[];
  onAdd: (config: Omit<BucketConfig, 'id' | 'order'> & { order?: number }) => void;
  onUpdate: (id: string, updates: Partial<BucketConfig>) => void;
  onDelete: (id: string) => void;
  onReorder: (configs: BucketConfig[]) => void;
}

export default function BucketManagement({
  buckets,
  onAdd,
  onUpdate,
  onDelete,
  onReorder,
}: BucketManagementProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newBuckets = [...buckets];
    const draggedItem = newBuckets[draggedIndex];
    newBuckets.splice(draggedIndex, 1);
    newBuckets.splice(index, 0, draggedItem);
    
    onReorder(newBuckets);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-accent-900 mb-2">Bucket Management</h1>
        <p className="text-accent-600">Configure your expense buckets (cash or credit cards)</p>
        <div className="h-1 w-24 bg-gradient-to-r from-primary-400 to-primary-300 rounded-full mt-3"></div>
      </div>

      <div className="card mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-accent-900">Your Buckets</h2>
          <button
            onClick={() => setIsAdding(true)}
            className="btn-primary px-4 py-2 text-sm"
          >
            + Add Bucket
          </button>
        </div>

        {isAdding && (
          <div className="mb-6">
            <BucketForm
              onSave={(config) => {
                onAdd({
                  ...config,
                  order: buckets.length, // Add at the end
                });
                setIsAdding(false);
              }}
              onCancel={() => setIsAdding(false)}
            />
          </div>
        )}

        <div className="space-y-3">
          {buckets.length === 0 ? (
            <div className="text-center py-8 text-accent-400">
              No buckets configured. Add your first bucket to get started.
            </div>
          ) : (
            buckets.map((bucket, index) => (
              <div
                key={bucket.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`border-2 rounded-xl p-4 bg-gradient-to-br from-white to-primary-50/30 hover:border-primary-300 transition-all duration-200 cursor-move ${
                  draggedIndex === index ? 'opacity-50 border-primary-400' : 'border-accent-200'
                }`}
              >
                <BucketRow
                  bucket={bucket}
                  onUpdate={(updates) => onUpdate(bucket.id, updates)}
                  onDelete={() => {
                    try {
                      onDelete(bucket.id);
                    } catch (error) {
                      alert((error as Error).message || 'Cannot delete bucket with existing expenses');
                    }
                  }}
                />
              </div>
            ))
          )}
        </div>

        {buckets.length > 0 && (
          <div className="mt-6 pt-4 border-t-2 border-accent-100 text-xs text-accent-500 text-center">
            Drag and drop to reorder buckets
          </div>
        )}
      </div>
    </div>
  );
}

interface BucketRowProps {
  bucket: BucketConfig;
  onUpdate: (updates: Partial<BucketConfig>) => void;
  onDelete: () => void;
}

function BucketRow({ bucket, onUpdate, onDelete }: BucketRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(bucket.name);
  const [type, setType] = useState<BucketType>(bucket.type);
  const [paymentDay, setPaymentDay] = useState(bucket.paymentDay?.toString() || '');

  const handleSave = () => {
    onUpdate({
      name: name.trim(),
      type,
      paymentDay: type === 'credit_card' && paymentDay ? parseInt(paymentDay, 10) : undefined,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setName(bucket.name);
    setType(bucket.type);
    setPaymentDay(bucket.paymentDay?.toString() || '');
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-accent-700 mb-1">
              Bucket Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field w-full text-sm"
              placeholder="e.g., Visa Card"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-accent-700 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as BucketType)}
              className="input-field w-full text-sm"
            >
              <option value="cash">Cash</option>
              <option value="credit_card">Credit Card</option>
            </select>
          </div>
          {type === 'credit_card' && (
            <div>
              <label className="block text-xs font-medium text-accent-700 mb-1">
                Payment Day (1-31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={paymentDay}
                onChange={(e) => setPaymentDay(e.target.value)}
                className="input-field w-full text-sm"
                placeholder="Day"
              />
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={handleSave} className="btn-success text-sm px-4 py-2">
            ✓ Save
          </button>
          <button onClick={handleCancel} className="btn-secondary text-sm px-4 py-2">
            ✕ Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4 flex-1">
        <div className="w-8 h-8 rounded-lg bg-primary-400 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
          {bucket.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-accent-900 mb-1">{bucket.name}</div>
          <div className="flex items-center gap-3 text-xs text-accent-600">
            <span className={`px-2 py-0.5 rounded-full ${
              bucket.type === 'cash'
                ? 'bg-green-100 text-green-700'
                : 'bg-blue-100 text-blue-700'
            }`}>
              {bucket.type === 'cash' ? 'Cash' : 'Credit Card'}
            </span>
            {bucket.type === 'credit_card' && bucket.paymentDay && (
              <span className="text-accent-500">
                Payment day: {bucket.paymentDay}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setIsEditing(true)}
          className="px-3 py-1.5 text-xs bg-primary-400 text-white rounded-lg hover:bg-primary-500 active:scale-95 transition-all duration-200"
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          className="btn-danger text-xs px-3 py-1.5"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

interface BucketFormProps {
  onSave: (config: Omit<BucketConfig, 'id' | 'order'>) => void;
  onCancel: () => void;
}

function BucketForm({ onSave, onCancel }: BucketFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<BucketType>('cash');
  const [paymentDay, setPaymentDay] = useState('');

  const handleSave = () => {
    if (!name.trim()) return;
    
    onSave({
      name: name.trim(),
      type,
      paymentDay: type === 'credit_card' && paymentDay ? parseInt(paymentDay, 10) : undefined,
    });
    
    setName('');
    setType('cash');
    setPaymentDay('');
  };

  return (
    <div className="border-2 border-primary-300 rounded-xl p-4 bg-primary-50/50">
      <h3 className="font-semibold text-accent-900 mb-4">Add New Bucket</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-accent-700 mb-1">
            Bucket Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') onCancel();
            }}
            className="input-field w-full text-sm"
            placeholder="e.g., Visa Card"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-accent-700 mb-1">
            Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as BucketType)}
            className="input-field w-full text-sm"
          >
            <option value="cash">Cash</option>
            <option value="credit_card">Credit Card</option>
          </select>
        </div>
        {type === 'credit_card' && (
          <div>
            <label className="block text-xs font-medium text-accent-700 mb-1">
              Payment Day (1-31)
            </label>
            <input
              type="number"
              min="1"
              max="31"
              value={paymentDay}
              onChange={(e) => setPaymentDay(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
                if (e.key === 'Escape') onCancel();
              }}
              className="input-field w-full text-sm"
              placeholder="Day"
            />
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <button onClick={handleSave} className="btn-success text-sm px-4 py-2">
          ✓ Add Bucket
        </button>
        <button onClick={onCancel} className="btn-secondary text-sm px-4 py-2">
          ✕ Cancel
        </button>
      </div>
    </div>
  );
}
