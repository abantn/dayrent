'use client';

import { Rental } from '@/types/rental';
import { Car } from '@/types/car';
import { calculateKMCharges } from '@/lib/calculations';
import { useState, useEffect } from 'react';

interface ChargeCalculatorProps {
  rental: Rental | null;
  car: Car;
  onTotalChange?: (total: number) => void;
}

export default function ChargeCalculator({ rental, car, onTotalChange }: ChargeCalculatorProps) {
  const [dailyRate, setDailyRate] = useState(car.daily_rate);
  const [kmRate, setKmRate] = useState(car.km_rate);

  useEffect(() => {
    setDailyRate(car.daily_rate);
    setKmRate(car.km_rate);
  }, [car]);

  if (!rental) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 p-6 dark:from-gray-800 dark:to-gray-700">
        <p className="text-center text-gray-600 dark:text-gray-400">
          No active rental. Charges will be calculated when rental starts.
        </p>
      </div>
    );
  }

  // If rental is not completed, use current date and current KM for estimation
  const isCompleted = rental.end_km && rental.end_date;
  const calculationDate = rental.end_date || new Date().toISOString().split('T')[0];
  const calculationKm = rental.end_km || rental.start_km;

  const rentalData: Rental = {
    ...rental,
    daily_rate: dailyRate,
    end_km: calculationKm,
    end_date: calculationDate,
  };

  const breakdown = calculateKMCharges(rentalData, car.km_included_per_day, kmRate);

  useEffect(() => {
    if (onTotalChange) {
      onTotalChange(breakdown.totalAmount);
    }
  }, [breakdown.totalAmount, onTotalChange]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 p-6 text-white">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold">
            {isCompleted ? 'Charge Breakdown' : 'Estimated Charges'}
          </h3>
          {!isCompleted && (
            <span className="rounded-full bg-yellow-400/30 px-3 py-1 text-xs font-semibold text-yellow-100">
              Estimate
            </span>
          )}
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="opacity-90">Rental Days</span>
            <span className="font-semibold">{breakdown.rentalDays} days</span>
          </div>
          <div className="flex justify-between">
            <span className="opacity-90">Daily Rate</span>
            <span className="font-semibold">${dailyRate.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t border-white/20 pt-2">
            <span className="opacity-90">Daily Charges</span>
            <span className="font-semibold">${breakdown.dailyCharges.toFixed(2)}</span>
          </div>
          
          <div className="mt-4 space-y-2 border-t border-white/20 pt-4">
            <div className="flex justify-between text-sm">
              <span className="opacity-90">Total KM</span>
              <span>{breakdown.totalKm.toLocaleString()} km</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="opacity-90">Included KM</span>
              <span>{breakdown.includedKm.toLocaleString()} km</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="opacity-90">Extra KM</span>
              <span>{breakdown.extraKm.toLocaleString()} km</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="opacity-90">KM Rate</span>
              <span>${kmRate.toFixed(2)}/km</span>
            </div>
            <div className="flex justify-between border-t border-white/20 pt-2">
              <span className="opacity-90">KM Charges</span>
              <span className="font-semibold">${breakdown.kmCharges.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="mt-4 flex justify-between border-t-2 border-white/30 pt-4 text-2xl font-bold">
            <span>Total Amount</span>
            <span>${breakdown.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Daily Rate
          </label>
          <input
            type="number"
            value={dailyRate}
            onChange={(e) => setDailyRate(parseFloat(e.target.value) || 0)}
            step="0.01"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            KM Rate
          </label>
          <input
            type="number"
            value={kmRate}
            onChange={(e) => setKmRate(parseFloat(e.target.value) || 0)}
            step="0.01"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}

