'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Car } from '@/types/car';
import { Rental } from '@/types/rental';
import MileageTracker from '@/components/MileageTracker';
import VideoUpload from '@/components/VideoUpload';
import CustomerVerification from '@/components/CustomerVerification';
import ChargeCalculator from '@/components/ChargeCalculator';
import DamageReport from '@/components/DamageReport';
import RateEditor from '@/components/RateEditor';
import { Video, Damage, IdVerification } from '@/types/payment';

export default function CarDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [car, setCar] = useState<Car | null>(null);
  const [rental, setRental] = useState<Rental | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [damages, setDamages] = useState<Damage[]>([]);
  const [verification, setVerification] = useState<IdVerification | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [endKm, setEndKm] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (params.id) {
      fetchCarDetails();
    }
  }, [params.id]);

  const fetchCarDetails = async () => {
    try {
      const response = await fetch(`/api/cars/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setCar(data);
        setRental(data.current_rental || null);
        setVideos(data.videos || []);
        setDamages(data.damages || []);
        setVerification(data.verification || null);
      }
    } catch (error) {
      console.error('Error fetching car:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async () => {
    if (!endKm || !endDate) {
      alert('Please enter end KM and end date');
      return;
    }

    try {
      const response = await fetch(`/api/cars/${params.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          end_km: parseInt(endKm),
          end_date: endDate,
        }),
      });

      if (response.ok) {
        router.refresh();
        fetchCarDetails();
        setShowReturnForm(false);
        setEndKm('');
        setEndDate('');
      } else {
        alert('Failed to process return');
      }
    } catch (error) {
      console.error('Error processing return:', error);
      alert('Failed to process return');
    }
  };

  const handleSaveRates = async (updates: Partial<Car>) => {
    const response = await fetch(`/api/cars/${params.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    if (response.ok) {
      fetchCarDetails();
    } else {
      throw new Error('Failed to save rates');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Car not found</h1>
          <Link href="/" className="mt-4 text-purple-600 hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center text-purple-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 p-8 text-white">
          <h1 className="text-4xl font-bold">
            {car.make} {car.model}
          </h1>
          <p className="mt-2 text-xl opacity-90">
            {car.year} • {car.color} • {car.plate}
          </p>
          {rental && (rental as any).customer_name && (
            <div className="mt-4 rounded-lg bg-white/20 p-4 backdrop-blur-sm">
              <p className="text-sm opacity-90">Current Rental</p>
              <p className="text-lg font-semibold">{(rental as any).customer_name}</p>
              <p className="text-sm opacity-90">{(rental as any).customer_phone}</p>
              {(rental as any).customer_email && (
                <p className="text-sm opacity-90">{(rental as any).customer_email}</p>
              )}
            </div>
          )}
        </div>


        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <MileageTracker rental={rental} car={car} onUpdate={fetchCarDetails} />
          <ChargeCalculator rental={rental} car={car} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RateEditor car={car} onSave={handleSaveRates} />
          {rental && (
            <CustomerVerification
              rentalId={rental.id}
              customerId={rental.customer_id}
              verification={verification}
            />
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <VideoUpload
            carId={car.id}
            rentalId={rental?.id}
            videos={videos}
            videoType="before"
          />
          <VideoUpload
            carId={car.id}
            rentalId={rental?.id}
            videos={videos}
            videoType="after"
          />
        </div>

        <div className="mt-6">
          <DamageReport carId={car.id} rentalId={rental?.id} damages={damages} />
        </div>

        {rental && rental.status === 'active' && (
          <div className="mt-6">
            <button
              onClick={() => setShowReturnForm(!showReturnForm)}
              className="w-full rounded-lg bg-gradient-to-r from-red-500 to-pink-500 px-6 py-4 text-lg font-semibold text-white transition-all hover:from-red-600 hover:to-pink-600"
            >
              Process Return
            </button>

            {showReturnForm && (
              <div className="mt-4 rounded-2xl bg-white p-6 dark:bg-gray-800">
                <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
                  Process Car Return
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      End KM
                    </label>
                    <input
                      type="number"
                      value={endKm}
                      onChange={(e) => setEndKm(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <button
                    onClick={handleReturn}
                    className="w-full rounded-lg bg-red-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-600"
                  >
                    Complete Return
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

