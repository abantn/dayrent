import { Rental } from './rental';

export type CarStatus = 'available' | 'rented' | 'maintenance';

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  color: string;
  daily_rate: number;
  km_rate: number;
  km_included_per_day: number;
  status: CarStatus;
  created_at: string;
}

export interface CarWithRental extends Car {
  current_rental?: Rental;
}

