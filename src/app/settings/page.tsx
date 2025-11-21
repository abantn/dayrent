'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AnimatedCard from '@/components/ui/AnimatedCard';

export default function SettingsPage() {
  const [defaultDailyRate, setDefaultDailyRate] = useState(75);
  const [defaultKmRate, setDefaultKmRate] = useState(0.25);
  const [defaultKmIncluded, setDefaultKmIncluded] = useState(200);
  const [videoDeleteDays, setVideoDeleteDays] = useState(30);
  const [maxVideoSize, setMaxVideoSize] = useState(100);
  const [currency, setCurrency] = useState('USD');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load settings from localStorage or API
    const saved = localStorage.getItem('carRentalSettings');
    if (saved) {
      const settings = JSON.parse(saved);
      setDefaultDailyRate(settings.defaultDailyRate || 75);
      setDefaultKmRate(settings.defaultKmRate || 0.25);
      setDefaultKmIncluded(settings.defaultKmIncluded || 200);
      setVideoDeleteDays(settings.videoDeleteDays || 30);
      setMaxVideoSize(settings.maxVideoSize || 100);
      setCurrency(settings.currency || 'USD');
    }
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const settings = {
      defaultDailyRate,
      defaultKmRate,
      defaultKmIncluded,
      videoDeleteDays,
      maxVideoSize,
      currency,
    };
    localStorage.setItem('carRentalSettings', JSON.stringify(settings));
    // In a real app, you'd save to database via API
    setTimeout(() => {
      setSaving(false);
      alert('Settings saved successfully!');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center text-purple-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="mb-8 text-4xl font-bold text-gray-900 dark:text-white">Settings</h1>

        <div className="space-y-6">
          <AnimatedCard animation="fade">
            <div className="rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 p-6 dark:from-blue-900/20 dark:to-cyan-900/20">
              <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
                Default Rates
              </h2>
              <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                These rates will be used as defaults when adding new cars.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Default Daily Rate ({currency})
                  </label>
                  <input
                    type="number"
                    value={defaultDailyRate}
                    onChange={(e) => setDefaultDailyRate(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Default KM Rate ({currency}/km)
                  </label>
                  <input
                    type="number"
                    value={defaultKmRate}
                    onChange={(e) => setDefaultKmRate(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Default KM Included Per Day
                  </label>
                  <input
                    type="number"
                    value={defaultKmIncluded}
                    onChange={(e) => setDefaultKmIncluded(parseInt(e.target.value) || 0)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </AnimatedCard>

          <AnimatedCard animation="fade" delay={100}>
            <div className="rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 p-6 dark:from-purple-900/20 dark:to-pink-900/20">
              <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
                Video Storage Settings
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Auto-delete Videos After (days)
                  </label>
                  <select
                    value={videoDeleteDays}
                    onChange={(e) => setVideoDeleteDays(parseInt(e.target.value))}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="7">7 days</option>
                    <option value="30">30 days</option>
                    <option value="60">60 days</option>
                    <option value="90">90 days</option>
                    <option value="never">Never</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Max Video Size (MB)
                  </label>
                  <input
                    type="number"
                    value={maxVideoSize}
                    onChange={(e) => setMaxVideoSize(parseInt(e.target.value) || 100)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </AnimatedCard>

          <AnimatedCard animation="fade" delay={200}>
            <div className="rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 p-6 dark:from-amber-900/20 dark:to-orange-900/20">
              <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
                General Settings
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD (C$)</option>
                    <option value="AUD">AUD (A$)</option>
                  </select>
                </div>
              </div>
            </div>
          </AnimatedCard>

          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-8 py-3 font-semibold text-white transition-all hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

