import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { calculateKMCharges } from '@/lib/calculations';
import { Rental } from '@/types/rental';

export async function GET(
  request: NextRequest,
  { params }: { params: { rentalId: string } }
) {
  try {
    const rental = db.prepare(`
      SELECT r.*, c.km_rate, c.km_included_per_day
      FROM rentals r
      JOIN cars c ON r.car_id = c.id
      WHERE r.id = ?
    `).get(params.rentalId) as any;

    if (!rental) {
      return NextResponse.json({ error: 'Rental not found' }, { status: 404 });
    }

    const rentalData: Rental = {
      id: rental.id,
      car_id: rental.car_id,
      customer_id: rental.customer_id,
      start_km: rental.start_km,
      end_km: rental.end_km,
      start_date: rental.start_date,
      end_date: rental.end_date,
      daily_rate: rental.daily_rate,
      km_charges: rental.km_charges,
      total_amount: rental.total_amount,
      status: rental.status,
      created_at: rental.created_at,
    };

    const breakdown = calculateKMCharges(
      rentalData,
      rental.km_included_per_day,
      rental.km_rate
    );

    // Get payments
    const payments = db.prepare(`
      SELECT * FROM payments WHERE rental_id = ? ORDER BY payment_date DESC
    `).all(params.rentalId);

    const totalPaid = payments.reduce((sum: number, p: any) => sum + p.amount, 0);
    const remaining = breakdown.totalAmount - totalPaid;

    return NextResponse.json({
      breakdown,
      payments,
      totalPaid,
      remaining,
    });
  } catch (error) {
    console.error('Error calculating charges:', error);
    return NextResponse.json(
      { error: 'Failed to calculate charges' },
      { status: 500 }
    );
  }
}

