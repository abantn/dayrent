'use client';

import { useState, useRef } from 'react';
import { IdVerification } from '@/types/payment';

interface CustomerVerificationProps {
  rentalId: string;
  customerId: string;
  verification: IdVerification | null;
}

export default function CustomerVerification({
  rentalId,
  customerId,
  verification,
}: CustomerVerificationProps) {
  const [uploading, setUploading] = useState<'front' | 'back' | null>(null);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (type: 'front' | 'back', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(type);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', `id_${type}`);
    formData.append('rentalId', rentalId);

    try {
      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      window.location.reload();
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload photo');
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 p-6 dark:from-amber-900/20 dark:to-orange-900/20">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Customer ID Verification
        </h3>
        <span className="rounded-full bg-yellow-200 px-3 py-1 text-xs font-semibold text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
          Optional
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            License Front
          </label>
          {verification?.license_front_url ? (
            <div className="space-y-2">
              <img
                src={verification.license_front_url}
                alt="License Front"
                className="h-32 w-full rounded-lg object-cover"
              />
              <button
                onClick={() => frontInputRef.current?.click()}
                className="w-full rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Replace
              </button>
            </div>
          ) : (
            <button
              onClick={() => frontInputRef.current?.click()}
              disabled={uploading === 'front'}
              className="flex h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white transition-colors hover:border-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:hover:border-gray-500"
            >
              {uploading === 'front' ? (
                <span className="text-sm text-gray-600 dark:text-gray-400">Uploading...</span>
              ) : (
                <span className="text-sm text-gray-600 dark:text-gray-400">+ Upload Front</span>
              )}
            </button>
          )}
          <input
            ref={frontInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleUpload('front', e)}
            className="hidden"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            License Back
          </label>
          {verification?.license_back_url ? (
            <div className="space-y-2">
              <img
                src={verification.license_back_url}
                alt="License Back"
                className="h-32 w-full rounded-lg object-cover"
              />
              <button
                onClick={() => backInputRef.current?.click()}
                className="w-full rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Replace
              </button>
            </div>
          ) : (
            <button
              onClick={() => backInputRef.current?.click()}
              disabled={uploading === 'back'}
              className="flex h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white transition-colors hover:border-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:hover:border-gray-500"
            >
              {uploading === 'back' ? (
                <span className="text-sm text-gray-600 dark:text-gray-400">Uploading...</span>
              ) : (
                <span className="text-sm text-gray-600 dark:text-gray-400">+ Upload Back</span>
              )}
            </button>
          )}
          <input
            ref={backInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleUpload('back', e)}
            className="hidden"
          />
        </div>
      </div>

      {verification?.verified_at && (
        <div className="mt-4 rounded-lg bg-green-100 p-3 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-300">
          ✓ Verified on {new Date(verification.verified_at).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}

