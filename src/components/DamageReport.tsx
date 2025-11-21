'use client';

import { useState, useRef } from 'react';
import { Damage } from '@/types/payment';

interface DamageReportProps {
  carId: string;
  rentalId?: string;
  damages: Damage[];
}

export default function DamageReport({ carId, rentalId, damages }: DamageReportProps) {
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'minor' | 'major' | 'severe'>('minor');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const severityColors = {
    minor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    major: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    severe: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('type', 'damage');
    formData.append('carId', carId);
    if (rentalId) formData.append('rentalId', rentalId);
    formData.append('description', description);
    formData.append('severity', severity);
    if (photoFile) {
      formData.append('file', photoFile);
    }

    try {
      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to report damage');
      }

      window.location.reload();
    } catch (error) {
      console.error('Error reporting damage:', error);
      alert('Failed to report damage');
    } finally {
      setUploading(false);
      setShowForm(false);
      setDescription('');
      setSeverity('minor');
      setPhotoFile(null);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-red-100 to-pink-100 p-6 dark:from-red-900/20 dark:to-pink-900/20">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Damage Reports</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-600"
        >
          {showForm ? 'Cancel' : '+ Add Damage'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 space-y-4 rounded-lg bg-white p-4 dark:bg-gray-800">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Severity
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as any)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="minor">Minor</option>
              <option value="major">Major</option>
              <option value="severe">Severe</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Photo (Optional)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-700"
            />
          </div>
          <button
            type="submit"
            disabled={uploading}
            className="w-full rounded-lg bg-red-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-600 disabled:opacity-50"
          >
            {uploading ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {damages.length === 0 ? (
          <p className="text-center text-gray-600 dark:text-gray-400">No damage reports</p>
        ) : (
          damages.map((damage) => (
            <div
              key={damage.id}
              className="rounded-lg bg-white p-4 dark:bg-gray-800"
            >
              <div className="mb-2 flex items-center justify-between">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${severityColors[damage.severity]}`}
                >
                  {damage.severity.toUpperCase()}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(damage.reported_date).toLocaleDateString()}
                </span>
              </div>
              <p className="mb-2 text-gray-900 dark:text-white">{damage.description}</p>
              {damage.photo_url && (
                <img
                  src={damage.photo_url}
                  alt="Damage"
                  className="h-32 w-full rounded-lg object-cover"
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

