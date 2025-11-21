export interface Payment {
  id: string;
  rental_id: string;
  amount: number;
  payment_date: string;
  payment_method?: string;
  notes?: string;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  created_at: string;
}

export interface Damage {
  id: string;
  car_id: string;
  rental_id?: string;
  description: string;
  severity: 'minor' | 'major' | 'severe';
  reported_date: string;
  photo_url?: string;
  created_at: string;
}

export interface IdVerification {
  id: string;
  customer_id: string;
  rental_id: string;
  license_front_url?: string;
  license_back_url?: string;
  verified_at?: string;
  created_at: string;
}

export interface Video {
  id: string;
  car_id: string;
  rental_id?: string;
  video_type: 'before' | 'after';
  video_url: string;
  file_size: number;
  recorded_at: string;
  delete_after_date?: string;
  created_at: string;
}

