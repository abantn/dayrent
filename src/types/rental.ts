export type RentalStatus = 'active' | 'completed' | 'cancelled';

export interface Rental {
  id: string;
  car_id: string;
  customer_id: string;
  start_km: number;
  end_km?: number;
  start_date: string;
  end_date?: string;
  daily_rate: number;
  km_charges: number;
  total_amount: number;
  status: RentalStatus;
  created_at: string;
}

export interface RentalWithDetails extends Rental {
  car?: {
    make: string;
    model: string;
    plate: string;
  };
  customer?: {
    name: string;
    phone: string;
    email: string;
  };
}

