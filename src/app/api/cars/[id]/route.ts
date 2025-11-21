import { NextRequest, NextResponse } from 'next/server';
import { db, generateId } from '@/lib/database';
import { Car } from '@/types/car';
import { calculateKMCharges } from '@/lib/calculations';
import { Rental } from '@/types/rental';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const car = db.prepare('SELECT * FROM cars WHERE id = ?').get(params.id) as Car | undefined;
    
    if (!car) {
      return NextResponse.json({ error: 'Car not found' }, { status: 404 });
    }

    // Get current rental
    const currentRental = db.prepare(`
      SELECT r.*, c.name as customer_name, c.phone as customer_phone, c.email as customer_email
      FROM rentals r
      JOIN customers c ON r.customer_id = c.id
      WHERE r.car_id = ? AND r.status = 'active'
      LIMIT 1
    `).get(params.id) as any;

    // Get damages
    const damages = db.prepare(`
      SELECT * FROM damages WHERE car_id = ? ORDER BY reported_date DESC
    `).all(params.id);

    // Get videos
    const videos = db.prepare(`
      SELECT * FROM videos WHERE car_id = ? ORDER BY recorded_at DESC
    `).all(params.id);

    // Get verification if rental exists
    let verification = null;
    if (currentRental) {
      verification = db.prepare(`
        SELECT * FROM id_verifications WHERE rental_id = ? LIMIT 1
      `).get(currentRental.id) as any;
    }

    return NextResponse.json({
      ...car,
      current_rental: currentRental || null,
      damages,
      videos,
      verification: verification || null,
    });
  } catch (error) {
    console.error('Error fetching car:', error);
    return NextResponse.json(
      { error: 'Failed to fetch car' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const updates: string[] = [];
    const values: any[] = [];

    if (body.make !== undefined) {
      updates.push('make = ?');
      values.push(body.make);
    }
    if (body.model !== undefined) {
      updates.push('model = ?');
      values.push(body.model);
    }
    if (body.year !== undefined) {
      updates.push('year = ?');
      values.push(body.year);
    }
    if (body.plate !== undefined) {
      updates.push('plate = ?');
      values.push(body.plate);
    }
    if (body.color !== undefined) {
      updates.push('color = ?');
      values.push(body.color);
    }
    if (body.daily_rate !== undefined) {
      updates.push('daily_rate = ?');
      values.push(body.daily_rate);
    }
    if (body.km_rate !== undefined) {
      updates.push('km_rate = ?');
      values.push(body.km_rate);
    }
    if (body.km_included_per_day !== undefined) {
      updates.push('km_included_per_day = ?');
      values.push(body.km_included_per_day);
    }
    if (body.status !== undefined) {
      updates.push('status = ?');
      values.push(body.status);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    values.push(params.id);
    db.prepare(`UPDATE cars SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    const updatedCar = db.prepare('SELECT * FROM cars WHERE id = ?').get(params.id) as Car;
    return NextResponse.json(updatedCar);
  } catch (error: any) {
    console.error('Error updating car:', error);
    return NextResponse.json(
      { error: 'Failed to update car' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { end_km, end_date } = body;

    // Get current rental
    const rental = db.prepare(`
      SELECT r.*, c.km_rate, c.km_included_per_day
      FROM rentals r
      JOIN cars c ON r.car_id = c.id
      WHERE r.car_id = ? AND r.status = 'active'
      LIMIT 1
    `).get(params.id) as any;

    if (!rental) {
      return NextResponse.json({ error: 'No active rental found' }, { status: 404 });
    }

    if (!end_km || !end_date) {
      return NextResponse.json(
        { error: 'end_km and end_date are required' },
        { status: 400 }
      );
    }

    // Calculate charges
    const rentalData: Rental = {
      ...rental,
      end_km,
      end_date,
    };
    const breakdown = calculateKMCharges(rentalData, rental.km_included_per_day, rental.km_rate);

    // Update rental
    db.prepare(`
      UPDATE rentals 
      SET end_km = ?, end_date = ?, km_charges = ?, total_amount = ?, status = 'completed'
      WHERE id = ?
    `).run(end_km, end_date, breakdown.kmCharges, breakdown.totalAmount, rental.id);

    // Update car status
    db.prepare('UPDATE cars SET status = ? WHERE id = ?').run('available', params.id);

    const updatedRental = db.prepare('SELECT * FROM rentals WHERE id = ?').get(rental.id);
    return NextResponse.json({ rental: updatedRental, breakdown });
  } catch (error) {
    console.error('Error processing return:', error);
    return NextResponse.json(
      { error: 'Failed to process return' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check for active rentals
    const activeRental = db.prepare(`
      SELECT id FROM rentals WHERE car_id = ? AND status = 'active' LIMIT 1
    `).get(params.id);

    if (activeRental) {
      return NextResponse.json(
        { error: 'Cannot delete car with active rental' },
        { status: 400 }
      );
    }

    db.prepare('DELETE FROM cars WHERE id = ?').run(params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting car:', error);
    return NextResponse.json(
      { error: 'Failed to delete car' },
      { status: 500 }
    );
  }
}

