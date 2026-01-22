'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { loadSettings, updateSettings, AppSettings } from '@/lib/settings';

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [periodStartDay, setPeriodStartDay] = useState(settings.periodStartDay.toString());
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    const current = loadSettings();
    setSettings(current);
    setPeriodStartDay(current.periodStartDay.toString());
  }, []);

  const handleSave = () => {
    const day = parseInt(periodStartDay, 10);
    if (day < 1 || day > 31) {
      setSaveMessage('Period start day must be between 1 and 31');
      return;
    }

    setIsSaving(true);
    updateSettings({ periodStartDay: day });
    setSettings(loadSettings());
    setSaveMessage('Settings saved successfully!');
    setIsSaving(false);

    setTimeout(() => {
      setSaveMessage(null);
    }, 3000);
  };

  const handleReset = () => {
    setPeriodStartDay('1');
    updateSettings({ periodStartDay: 1 });
    setSettings(loadSettings());
    setSaveMessage('Settings reset to default');
    setTimeout(() => {
      setSaveMessage(null);
    }, 3000);
  };

  return (
    <div className="flex min-h-screen bg-accent-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-64 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto opacity-0 animate-[fadeIn_0.3s_ease-in-out_forwards]">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-accent-900 mb-2">Settings</h1>
            <p className="text-accent-600">Configure your finance tracking preferences</p>
            <div className="h-1 w-24 bg-gradient-to-r from-primary-400 to-primary-300 rounded-full mt-3"></div>
          </div>

          <div className="card mb-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-accent-900 mb-1">Period Configuration</h2>
              <p className="text-sm text-accent-600">
                Set the day when your financial period starts. For example, if you get paid on the 15th,
                set this to 15 to track from the 15th of one month to the 14th of the next.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-accent-700 mb-2">
                  Period Start Day
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={periodStartDay}
                    onChange={(e) => setPeriodStartDay(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave();
                    }}
                    className="input-field w-32"
                  />
                  <span className="text-sm text-accent-600">
                    (Day of month: 1-31)
                  </span>
                </div>
                <p className="text-xs text-accent-500 mt-2">
                  Current setting: Your periods run from day {settings.periodStartDay} to day {settings.periodStartDay - 1} of the next month
                </p>
              </div>

              {saveMessage && (
                <div
                  className={`p-3 rounded-lg text-sm ${
                    saveMessage.includes('success') || saveMessage.includes('reset')
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {saveMessage}
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="btn-primary px-6 py-2"
                >
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </button>
                <button
                  onClick={handleReset}
                  className="btn-secondary px-6 py-2"
                >
                  Reset to Default (Day 1)
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-accent-900 mb-1">About Periods</h2>
            </div>
            <div className="space-y-3 text-sm text-accent-700">
              <p>
                <strong className="text-accent-900">Why custom periods?</strong>
              </p>
              <p>
                Many people get paid on a specific day each month (like the 15th). Using custom periods
                allows you to track your finances from payday to payday, which often makes more sense
                than calendar months.
              </p>
              <div className="pt-3 border-t border-accent-200">
                <p className="font-medium text-accent-900 mb-2">Example:</p>
                <ul className="list-disc list-inside space-y-1 text-accent-600">
                  <li>If you set period start day to <strong>15</strong>, your periods will be:</li>
                  <li>Jan 15 - Feb 14, 2026</li>
                  <li>Feb 15 - Mar 14, 2026</li>
                  <li>Mar 15 - Apr 14, 2026</li>
                  <li>And so on...</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-accent-200">
                <p className="text-xs text-accent-500">
                  <strong>Note:</strong> Changing the period start day will affect how your data is organized.
                  Existing data will be migrated automatically to the new period structure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
