"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PhotoItem {
  id: string;
  user_id: string | null;
  title: string;
  image_url: string | null;
  photo_count: number;
  created_at: string;
}

interface UsePhotosOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'created_at';
  sortOrder?: 'asc' | 'desc';
}

export function usePhotos(options?: UsePhotosOptions) {
  const {
    limit = 3,
    offset = 0,
    sortBy = 'created_at',
    sortOrder = 'desc',
  } = options || {};

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('photos').select('*');

      query = query.order(sortBy, { ascending: sortOrder === 'asc' });
      query = query.limit(limit).range(offset, offset + limit - 1);

      const { data, error } = await query;

      if (error) {
        throw error;
      }
      setPhotos(data || []);
    } catch (err: any) {
      console.error('Error fetching photos:', err.message);
      setError(err.message || 'Gagal mengambil foto.');
      toast.error(`Gagal mengambil foto: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, sortBy, sortOrder]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  return { photos, loading, error, refetch: fetchPhotos };
}