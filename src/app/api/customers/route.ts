import { NextRequest, NextResponse } from 'next/server';
import { db, generateId } from '@/lib/database';
import { Customer } from '@/types/payment';

export async function GET() {
  try {
    const customers = db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all();
    return NextResponse.json(customers);
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customers' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, email } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Name and phone are required' },
        { status: 400 }
      );
    }

    const id = generateId();
    db.prepare(`
      INSERT INTO customers (id, name, phone, email)
      VALUES (?, ?, ?, ?)
    `).run(id, name, phone, email || null);

    const newCustomer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as Customer;
    return NextResponse.json(newCustomer, { status: 201 });
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json(
      { error: 'Failed to create customer' },
      { status: 500 }
    );
  }
}

