import { NextRequest, NextResponse } from 'next/server';
import { db, generateId } from '@/lib/database';
import { Payment } from '@/types/payment';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rentalId = searchParams.get('rentalId');

    let query = 'SELECT * FROM payments';
    const params: any[] = [];

    if (rentalId) {
      query += ' WHERE rental_id = ?';
      params.push(rentalId);
    }

    query += ' ORDER BY payment_date DESC';

    const payments = db.prepare(query).all(...params);
    return NextResponse.json(payments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      rental_id,
      amount,
      payment_date,
      payment_method,
      notes,
    } = body;

    if (!rental_id || !amount || !payment_date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const id = generateId();
    db.prepare(`
      INSERT INTO payments (id, rental_id, amount, payment_date, payment_method, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, rental_id, amount, payment_date, payment_method || null, notes || null);

    // Update rental payment status if fully paid
    const rental = db.prepare('SELECT total_amount FROM rentals WHERE id = ?').get(rental_id) as any;
    const totalPaid = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE rental_id = ?
    `).get(rental_id) as any;

    if (rental && totalPaid.total >= rental.total_amount) {
      // Mark as paid (you might want to add a payment_status field to rentals)
    }

    const newPayment = db.prepare('SELECT * FROM payments WHERE id = ?').get(id) as Payment;
    return NextResponse.json(newPayment, { status: 201 });
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    );
  }
}

