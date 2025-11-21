import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { db, generateId } from '@/lib/database';

const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads');

// Ensure upload directory exists (async)
async function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string; // 'id_front', 'id_back', 'damage', 'video_before', 'video_after'
    const carId = formData.get('carId') as string;
    const rentalId = formData.get('rentalId') as string | null;
    const deleteAfterDays = formData.get('deleteAfterDays') as string | null;

    if (!file || !type || !carId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate file size (videos max 100MB, images max 10MB)
    const maxSize = type.startsWith('video') ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Max size: ${maxSize / 1024 / 1024}MB` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const ext = file.name.split('.').pop();
    const filename = `${generateId()}.${ext}`;
    const filepath = join(UPLOAD_DIR, filename);
    const url = `/uploads/${filename}`;

    await writeFile(filepath, buffer);

    // Save to database based on type
    if (type === 'id_front' || type === 'id_back') {
      if (!rentalId) {
        return NextResponse.json(
          { error: 'rentalId required for ID verification' },
          { status: 400 }
        );
      }

      const rental = db.prepare('SELECT customer_id FROM rentals WHERE id = ?').get(rentalId) as any;
      if (!rental) {
        return NextResponse.json({ error: 'Rental not found' }, { status: 404 });
      }

      // Check if verification exists
      const existing = db.prepare(`
        SELECT id FROM id_verifications WHERE rental_id = ? AND customer_id = ?
      `).get(rentalId, rental.customer_id) as any;

      if (existing) {
        const field = type === 'id_front' ? 'license_front_url' : 'license_back_url';
        db.prepare(`UPDATE id_verifications SET ${field} = ? WHERE id = ?`).run(url, existing.id);
      } else {
        const id = generateId();
        const fields = type === 'id_front' 
          ? { license_front_url: url }
          : { license_back_url: url };
        db.prepare(`
          INSERT INTO id_verifications (id, customer_id, rental_id, ${Object.keys(fields)[0]})
          VALUES (?, ?, ?, ?)
        `).run(id, rental.customer_id, rentalId, Object.values(fields)[0]);
      }
    } else if (type === 'damage') {
      const description = formData.get('description') as string;
      const severity = formData.get('severity') as string;
      
      if (!description || !severity) {
        return NextResponse.json(
          { error: 'description and severity required for damage' },
          { status: 400 }
        );
      }

      const id = generateId();
      db.prepare(`
        INSERT INTO damages (id, car_id, rental_id, description, severity, reported_date, photo_url)
        VALUES (?, ?, ?, ?, ?, datetime('now'), ?)
      `).run(id, carId, rentalId || null, description, severity, url);
    } else if (type === 'video_before' || type === 'video_after') {
      const videoType = type === 'video_before' ? 'before' : 'after';
      let deleteAfterDate = null;
      
      if (deleteAfterDays && deleteAfterDays !== 'never') {
        const days = parseInt(deleteAfterDays);
        const deleteDate = new Date();
        deleteDate.setDate(deleteDate.getDate() + days);
        deleteAfterDate = deleteDate.toISOString();
      }

      const id = generateId();
      db.prepare(`
        INSERT INTO videos (id, car_id, rental_id, video_type, video_url, file_size, recorded_at, delete_after_date)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'), ?)
      `).run(id, carId, rentalId || null, videoType, url, file.size, deleteAfterDate);
    }

    return NextResponse.json({ url, filename });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}

