"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface VideoItem {
  id: string;
  user_id: string | null;
  title: string;
  image_url: string | null;
  duration: string | null;
  created_at: string;
}

interface UseVideosOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'created_at';
  sortOrder?: 'asc' | 'desc';
}

export function useVideos(options?: UseVideosOptions) {
  const {
    limit = 4,
    offset = 0,
    sortBy = 'created_at',
    sortOrder = 'desc',
  } = options || {};

  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('videos').select('*');

      query = query.order(sortBy, { ascending: sortOrder === 'asc' });
      query = query.limit(limit).range(offset, offset + limit - 1);

      const { data, error } = await query;

      if (error) {
        throw error;
      }
      setVideos(data || []);
    } catch (err: any) {
      console.error('Error fetching videos:', err.message);
      setError(err.message || 'Gagal mengambil video.');
      toast.error(`Gagal mengambil video: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, sortBy, sortOrder]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  return { videos, loading, error, refetch: fetchVideos };
}