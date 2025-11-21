'use client';

import { useState, useEffect } from 'react';
import { Car } from '@/types/car';
import { useRouter } from 'next/navigation';

interface NewRentalFlowProps {
  onClose: () => void;
}

export default function NewRentalFlow({ onClose }: NewRentalFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<'select-car' | 'customer-details'>('select-car');
  const [cars, setCars] = useState<(Car & { current_rental_id?: string })[]>([]);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rentalData, setRentalData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    startKm: '',
    startDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchAvailableCars();
  }, []);

  const fetchAvailableCars = async () => {
    try {
      const response = await fetch('/api/cars');
      if (response.ok) {
        const data = await response.json();
        // Filter only available cars (no active rental and not in maintenance)
        const available = data.filter(
          (car: Car & { current_rental_id?: string }) =>
            !car.current_rental_id && car.status !== 'maintenance'
        );
        setCars(available);
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCarSelect = (car: Car) => {
    setSelectedCar(car);
    setStep('customer-details');
  };

  const handleStartRental = async () => {
    if (!selectedCar) return;

    if (!rentalData.customerName || !rentalData.customerPhone || !rentalData.startKm || !rentalData.startDate) {
      alert('Please fill in all required fields (Name, Phone, Start KM, Start Date)');
      return;
    }

    setSubmitting(true);
    try {
      // First create or get customer
      const customerResponse = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: rentalData.customerName,
          phone: rentalData.customerPhone,
          email: rentalData.customerEmail || null,
        }),
      });

      if (!customerResponse.ok) {
        throw new Error('Failed to create customer');
      }

      const customer = await customerResponse.json();

      // Then create rental
      const rentalResponse = await fetch('/api/rentals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          car_id: selectedCar.id,
          customer_id: customer.id,
          start_km: parseInt(rentalData.startKm),
          start_date: rentalData.startDate,
          daily_rate: selectedCar.daily_rate || 0,
        }),
      });

      if (rentalResponse.ok) {
        alert('Rental started successfully!');
        onClose();
        router.refresh();
        // Navigate to car detail page
        router.push(`/cars/${selectedCar.id}`);
      } else {
        const error = await rentalResponse.json();
        alert(error.error || 'Failed to start rental');
      }
    } catch (error) {
      console.error('Error starting rental:', error);
      alert('Failed to start rental');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'select-car') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-gray-800 shadow-2xl">
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Select Car for Rental</h2>
            <button
              onClick={onClose}
              className="rounded-lg bg-gray-200 dark:bg-gray-700 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              Close
            </button>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500 border-t-transparent"></div>
              </div>
            ) : cars.length === 0 ? (
              <div className="rounded-2xl bg-gray-100 dark:bg-gray-700 p-12 text-center">
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  No available cars. All cars are currently rented or in maintenance.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {cars.map((car) => (
                  <button
                    key={car.id}
                    onClick={() => handleCarSelect(car)}
                    className="text-left rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-1 transition-all hover:scale-105 hover:shadow-lg"
                  >
                    <div className="rounded-lg bg-white dark:bg-gray-900 p-4">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {car.make} {car.model}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {car.year} • {car.color}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
                        {car.plate}
                      </p>
                      <div className="mt-3 flex gap-2 text-sm">
                        <span className="rounded bg-blue-100 dark:bg-blue-900/30 px-2 py-1 text-blue-800 dark:text-blue-300">
                          ${car.daily_rate}/day
                        </span>
                        <span className="rounded bg-purple-100 dark:bg-purple-900/30 px-2 py-1 text-purple-800 dark:text-purple-300">
                          ${car.km_rate}/km
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-gray-800 shadow-2xl">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Start New Rental</h2>
            {selectedCar && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {selectedCar.make} {selectedCar.model} • {selectedCar.plate}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-200 dark:bg-gray-700 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            Close
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <button
              onClick={() => setStep('select-car')}
              className="text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-2"
            >
              ← Back to Car Selection
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={rentalData.customerName}
                  onChange={(e) => setRentalData({ ...rentalData, customerName: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={rentalData.customerPhone}
                  onChange={(e) => setRentalData({ ...rentalData, customerPhone: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="+1234567890"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={rentalData.customerEmail}
                  onChange={(e) => setRentalData({ ...rentalData, customerEmail: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Start KM *
                </label>
                <input
                  type="number"
                  value={rentalData.startKm}
                  onChange={(e) => setRentalData({ ...rentalData, startKm: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={rentalData.startDate}
                  onChange={(e) => setRentalData({ ...rentalData, startDate: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Daily Rate
                </label>
                <input
                  type="number"
                  value={selectedCar?.daily_rate || 0}
                  disabled
                  className="w-full rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleStartRental}
                disabled={submitting}
                className="flex-1 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-3 font-semibold text-white transition-all hover:from-green-600 hover:to-emerald-600 disabled:opacity-50"
              >
                {submitting ? 'Starting Rental...' : 'Start Rental'}
              </button>
              <button
                onClick={() => setStep('select-car')}
                className="rounded-lg bg-gray-200 dark:bg-gray-700 px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

