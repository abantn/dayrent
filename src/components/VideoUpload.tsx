'use client';

import { useState, useRef } from 'react';
import { Video } from '@/types/payment';
import { differenceInDays, parseISO } from 'date-fns';

interface VideoUploadProps {
  carId: string;
  rentalId?: string;
  videos: Video[];
  videoType: 'before' | 'after';
}

export default function VideoUpload({ carId, rentalId, videos, videoType }: VideoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [deleteAfterDays, setDeleteAfterDays] = useState('30');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentVideo = videos.find((v) => v.video_type === videoType);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', `video_${videoType}`);
    formData.append('carId', carId);
    if (rentalId) formData.append('rentalId', rentalId);
    formData.append('deleteAfterDays', deleteAfterDays);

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
      alert('Failed to upload video');
    } finally {
      setUploading(false);
    }
  };

  const getDaysUntilDeletion = (deleteAfterDate: string) => {
    const deleteDate = parseISO(deleteAfterDate);
    const now = new Date();
    return differenceInDays(deleteDate, now);
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 p-6 dark:from-indigo-900/20 dark:to-purple-900/20">
      <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
        {videoType === 'before' ? 'Before Rental' : 'After Return'} Video
      </h3>

      {currentVideo ? (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-lg bg-black">
            <video
              src={currentVideo.video_url}
              controls
              className="w-full"
              style={{ maxHeight: '400px' }}
            />
          </div>
          <div className="rounded-lg bg-white/50 p-4 dark:bg-gray-800/50">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">File Size</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {(currentVideo.file_size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Recorded</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {new Date(currentVideo.recorded_at).toLocaleDateString()}
              </span>
            </div>
            {currentVideo.delete_after_date && (
              <div className="mt-2 rounded bg-yellow-100 p-2 text-sm text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                ⏰ Will be deleted in {getDaysUntilDeletion(currentVideo.delete_after_date)} days
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Auto-delete after:
            </label>
            <select
              value={deleteAfterDays}
              onChange={(e) => setDeleteAfterDays(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            >
              <option value="7">7 days</option>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
              <option value="never">Never</option>
            </select>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-3 font-semibold text-white transition-all hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : `Upload ${videoType === 'before' ? 'Before' : 'After'} Video`}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleUpload}
            className="hidden"
          />
        </div>
      )}
    </div>
  );
}

