'use client';

import { useState } from 'react';
import { Car } from '@/types/car';

interface RateEditorProps {
  car: Car;
  onSave: (updates: Partial<Car>) => Promise<void>;
}

export default function RateEditor({ car, onSave }: RateEditorProps) {
  const [dailyRate, setDailyRate] = useState(car.daily_rate);
  const [kmRate, setKmRate] = useState(car.km_rate);
  const [kmIncludedPerDay, setKmIncludedPerDay] = useState(car.km_included_per_day);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        daily_rate: dailyRate,
        km_rate: kmRate,
        km_included_per_day: kmIncludedPerDay,
      });
    } catch (error) {
      console.error('Error saving rates:', error);
      alert('Failed to save rates');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 p-6 dark:from-blue-900/20 dark:to-cyan-900/20">
      <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Rate Settings</h3>
      
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Daily Rate ($)
          </label>
          <input
            type="number"
            value={dailyRate}
            onChange={(e) => setDailyRate(parseFloat(e.target.value) || 0)}
            step="0.01"
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            KM Rate ($/km)
          </label>
          <input
            type="number"
            value={kmRate}
            onChange={(e) => setKmRate(parseFloat(e.target.value) || 0)}
            step="0.01"
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            KM Included Per Day
          </label>
          <input
            type="number"
            value={kmIncludedPerDay}
            onChange={(e) => setKmIncludedPerDay(parseInt(e.target.value) || 0)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-lg bg-blue-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Rates'}
        </button>
      </div>
    </div>
  );
}

