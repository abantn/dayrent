import { NextRequest, NextResponse } from 'next/server';
import { db, generateId } from '@/lib/database';
import { Car, CarStatus } from '@/types/car';

export async function GET() {
  try {
    const cars = db.prepare(`
      SELECT c.*, 
        (SELECT r.id FROM rentals r 
         WHERE r.car_id = c.id AND r.status = 'active' 
         LIMIT 1) as current_rental_id
      FROM cars c
      ORDER BY c.created_at DESC
    `).all() as (Car & { current_rental_id?: string })[];

    // Update status based on active rentals
    const carsWithStatus = cars.map(car => ({
      ...car,
      status: car.current_rental_id ? 'rented' : (car.status as CarStatus),
    }));

    return NextResponse.json(carsWithStatus);
  } catch (error) {
    console.error('Error fetching cars:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cars' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      make,
      model,
      year,
      plate,
      color,
      daily_rate,
      km_rate,
      km_included_per_day = 200,
    } = body;

    if (!make || !model || !year || !plate || !color || !daily_rate || !km_rate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const id = generateId();
    const car = db.prepare(`
      INSERT INTO cars (id, make, model, year, plate, color, daily_rate, km_rate, km_included_per_day, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')
    `).run(id, make, model, year, plate, color, daily_rate, km_rate, km_included_per_day);

    const newCar = db.prepare('SELECT * FROM cars WHERE id = ?').get(id) as Car;
    return NextResponse.json(newCar, { status: 201 });
  } catch (error: any) {
    console.error('Error creating car:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return NextResponse.json(
        { error: 'License plate already exists' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create car' },
      { status: 500 }
    );
  }
}

