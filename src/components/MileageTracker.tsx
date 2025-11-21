'use client';

import { useState } from 'react';
import { Rental } from '@/types/rental';
import { Car } from '@/types/car';
import { calculateKMCharges } from '@/lib/calculations';

interface MileageTrackerProps {
  rental: Rental | null;
  car: Car;
  onUpdate?: () => void;
}

export default function MileageTracker({ rental, car, onUpdate }: MileageTrackerProps) {
  const [editingStartKm, setEditingStartKm] = useState(false);
  const [editingEndKm, setEditingEndKm] = useState(false);
  const [startKmValue, setStartKmValue] = useState('');
  const [endKmValue, setEndKmValue] = useState('');
  const [updating, setUpdating] = useState(false);

  if (!rental) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 p-6 dark:from-gray-800 dark:to-gray-700">
        <p className="text-center text-gray-600 dark:text-gray-400">
          No active rental. Mileage will be tracked when rental starts.
        </p>
      </div>
    );
  }

  const breakdown = rental.end_km && rental.end_date
    ? calculateKMCharges(rental, car.km_included_per_day, car.km_rate)
    : null;

  const currentKm = rental.end_km || rental.start_km;
  const totalKm = rental.end_km ? rental.end_km - rental.start_km : 0;
  const includedKm = breakdown ? breakdown.includedKm : 0;
  const extraKm = breakdown ? breakdown.extraKm : 0;

  const handleUpdateStartKm = async () => {
    if (!startKmValue || isNaN(parseInt(startKmValue))) {
      alert('Please enter a valid KM value');
      return;
    }

    setUpdating(true);
    try {
      const response = await fetch('/api/rentals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: rental.id,
          start_km: parseInt(startKmValue),
        }),
      });

      if (response.ok) {
        setEditingStartKm(false);
        setStartKmValue('');
        if (onUpdate) onUpdate();
      } else {
        alert('Failed to update start KM');
      }
    } catch (error) {
      console.error('Error updating start KM:', error);
      alert('Failed to update start KM');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateEndKm = async () => {
    if (!endKmValue || isNaN(parseInt(endKmValue))) {
      alert('Please enter a valid KM value');
      return;
    }

    setUpdating(true);
    try {
      const response = await fetch('/api/rentals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: rental.id,
          end_km: parseInt(endKmValue),
        }),
      });

      if (response.ok) {
        setEditingEndKm(false);
        setEndKmValue('');
        if (onUpdate) onUpdate();
      } else {
        alert('Failed to update end KM');
      }
    } catch (error) {
      console.error('Error updating end KM:', error);
      alert('Failed to update end KM');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 p-6 dark:from-gray-800 dark:to-gray-700">
        <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Mileage Tracking</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium opacity-90">Start KM</p>
              {!editingStartKm && (
                <button
                  onClick={() => {
                    setEditingStartKm(true);
                    setStartKmValue(rental.start_km.toString());
                  }}
                  className="rounded bg-white/20 px-2 py-1 text-xs hover:bg-white/30"
                >
                  Edit
                </button>
              )}
            </div>
            {editingStartKm ? (
              <div className="space-y-2">
                <input
                  type="number"
                  value={startKmValue}
                  onChange={(e) => setStartKmValue(e.target.value)}
                  className="w-full rounded bg-white/20 px-3 py-2 text-2xl font-bold text-white placeholder-white/70 focus:bg-white/30 focus:outline-none"
                  placeholder={rental.start_km.toString()}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleUpdateStartKm}
                    disabled={updating}
                    className="flex-1 rounded bg-white/30 px-3 py-1 text-sm font-medium hover:bg-white/40 disabled:opacity-50"
                  >
                    {updating ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => {
                      setEditingStartKm(false);
                      setStartKmValue('');
                    }}
                    className="flex-1 rounded bg-white/20 px-3 py-1 text-sm font-medium hover:bg-white/30"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-3xl font-bold">{rental.start_km.toLocaleString()}</p>
            )}
          </div>
          <div className="rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 p-6 text-white">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium opacity-90">
                {rental.end_km ? 'End KM' : 'Current KM'}
              </p>
              {!editingEndKm && rental.status === 'active' && (
                <button
                  onClick={() => {
                    setEditingEndKm(true);
                    setEndKmValue(rental.end_km?.toString() || rental.start_km.toString());
                  }}
                  className="rounded bg-white/20 px-2 py-1 text-xs hover:bg-white/30"
                >
                  Edit
                </button>
              )}
            </div>
            {editingEndKm ? (
              <div className="space-y-2">
                <input
                  type="number"
                  value={endKmValue}
                  onChange={(e) => setEndKmValue(e.target.value)}
                  className="w-full rounded bg-white/20 px-3 py-2 text-2xl font-bold text-white placeholder-white/70 focus:bg-white/30 focus:outline-none"
                  placeholder={currentKm.toString()}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleUpdateEndKm}
                    disabled={updating}
                    className="flex-1 rounded bg-white/30 px-3 py-1 text-sm font-medium hover:bg-white/40 disabled:opacity-50"
                  >
                    {updating ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => {
                      setEditingEndKm(false);
                      setEndKmValue('');
                    }}
                    className="flex-1 rounded bg-white/20 px-3 py-1 text-sm font-medium hover:bg-white/30"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-3xl font-bold">{currentKm.toLocaleString()}</p>
            )}
          </div>
        </div>
      </div>

      {totalKm > 0 && (
        <div className="rounded-xl bg-gradient-to-br from-green-500 to-green-600 p-6 text-white">
          <p className="text-sm font-medium opacity-90">Total Distance</p>
          <p className="text-3xl font-bold">{totalKm.toLocaleString()} km</p>
        </div>
      )}

      {breakdown && (
        <div className="space-y-3">
          <div className="rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
            <div className="mb-2 flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Included KM</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {includedKm.toLocaleString()} km
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Extra KM</span>
              <span
                className={`font-semibold ${
                  extraKm > 0
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-green-600 dark:text-green-400'
                }`}
              >
                {extraKm.toLocaleString()} km
              </span>
            </div>
          </div>

          {extraKm > 0 && (
            <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-red-800 dark:text-red-300">
                  KM Charges
                </span>
                <span className="text-lg font-bold text-red-900 dark:text-red-200">
                  ${breakdown.kmCharges.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

