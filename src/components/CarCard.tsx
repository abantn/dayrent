'use client';

import Link from 'next/link';
import { Car } from '@/types/car';
import AnimatedCard from './ui/AnimatedCard';

interface CarCardProps {
  car: Car & { current_rental_id?: string };
}

export default function CarCard({ car }: CarCardProps) {
  const statusColors = {
    available: 'bg-green-500',
    rented: 'bg-red-500 animate-pulse',
    maintenance: 'bg-yellow-500',
  };

  const statusText = {
    available: 'Available',
    rented: 'Rented',
    maintenance: 'Maintenance',
  };

  const isRented = car.status === 'rented' || car.current_rental_id;

  return (
    <AnimatedCard animation="fade" className="group">
      <Link href={`/cars/${car.id}`}>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-1 transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <div className="rounded-xl bg-white p-6 dark:bg-gray-900">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {car.make} {car.model}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {car.year} • {car.color}
                </p>
              </div>
              <div className={`h-4 w-4 rounded-full ${statusColors[car.status]}`} />
            </div>

            <div className="mb-4 rounded-lg bg-gradient-to-r from-gray-100 to-gray-200 p-3 dark:from-gray-800 dark:to-gray-700">
              <p className="text-xs font-semibold uppercase text-gray-600 dark:text-gray-400">
                License Plate
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{car.plate}</p>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                <p className="text-xs text-blue-600 dark:text-blue-400">Daily Rate</p>
                <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
                  ${car.daily_rate}
                </p>
              </div>
              <div className="rounded-lg bg-purple-50 p-3 dark:bg-purple-900/20">
                <p className="text-xs text-purple-600 dark:text-purple-400">KM Rate</p>
                <p className="text-lg font-bold text-purple-900 dark:text-purple-100">
                  ${car.km_rate}/km
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  isRented
                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                }`}
              >
                {statusText[car.status]}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                View Details →
              </span>
            </div>
          </div>
        </div>
      </Link>
    </AnimatedCard>
  );
}

