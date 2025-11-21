import { NextRequest, NextResponse } from 'next/server';
import { db, generateId } from '@/lib/database';
import { Rental } from '@/types/rental';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query = `
      SELECT r.*, 
        c.make, c.model, c.plate,
        cu.name as customer_name, cu.phone as customer_phone, cu.email as customer_email
      FROM rentals r
      JOIN cars c ON r.car_id = c.id
      JOIN customers cu ON r.customer_id = cu.id
    `;

    const params: any[] = [];
    if (status) {
      query += ' WHERE r.status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const rentals = db.prepare(query).all(...params);
    return NextResponse.json(rentals);
  } catch (error) {
    console.error('Error fetching rentals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rentals' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      car_id,
      customer_id,
      start_km,
      start_date,
      daily_rate,
    } = body;

    if (!car_id || !customer_id || start_km === undefined || !start_date || !daily_rate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if car is available
    const car = db.prepare('SELECT status FROM cars WHERE id = ?').get(car_id) as any;
    if (!car) {
      return NextResponse.json({ error: 'Car not found' }, { status: 404 });
    }
    if (car.status !== 'available') {
      return NextResponse.json(
        { error: 'Car is not available' },
        { status: 400 }
      );
    }

    const id = generateId();
    db.prepare(`
      INSERT INTO rentals (id, car_id, customer_id, start_km, start_date, daily_rate, status)
      VALUES (?, ?, ?, ?, ?, ?, 'active')
    `).run(id, car_id, customer_id, start_km, start_date, daily_rate);

    // Update car status
    db.prepare('UPDATE cars SET status = ? WHERE id = ?').run('rented', car_id);

    const newRental = db.prepare('SELECT * FROM rentals WHERE id = ?').get(id) as Rental;
    return NextResponse.json(newRental, { status: 201 });
  } catch (error) {
    console.error('Error creating rental:', error);
    return NextResponse.json(
      { error: 'Failed to create rental' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Rental ID required' }, { status: 400 });
    }

    const updateFields: string[] = [];
    const values: any[] = [];

    if (updates.start_km !== undefined) {
      updateFields.push('start_km = ?');
      values.push(updates.start_km);
    }
    if (updates.end_km !== undefined) {
      updateFields.push('end_km = ?');
      values.push(updates.end_km);
    }
    if (updates.end_date !== undefined) {
      updateFields.push('end_date = ?');
      values.push(updates.end_date);
    }
    if (updates.status !== undefined) {
      updateFields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.km_charges !== undefined) {
      updateFields.push('km_charges = ?');
      values.push(updates.km_charges);
    }
    if (updates.total_amount !== undefined) {
      updateFields.push('total_amount = ?');
      values.push(updates.total_amount);
    }

    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    values.push(id);
    db.prepare(`UPDATE rentals SET ${updateFields.join(', ')} WHERE id = ?`).run(...values);

    const updatedRental = db.prepare('SELECT * FROM rentals WHERE id = ?').get(id) as Rental;
    return NextResponse.json(updatedRental);
  } catch (error) {
    console.error('Error updating rental:', error);
    return NextResponse.json(
      { error: 'Failed to update rental' },
      { status: 500 }
    );
  }
}

