"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PopularTag {
  tag: string;
  count: number;
}

interface UsePopularTagsOptions {
  limit?: number;
  startDate?: Date | null;
  endDate?: Date | null;
}

export function usePopularTags(options?: UsePopularTagsOptions) {
  const { limit = 10, startDate, endDate } = options || {};

  const [popularTags, setPopularTags] = useState<PopularTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPopularTags = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.rpc('get_popular_tags', {
        limit_count: limit,
        start_date_param: startDate?.toISOString() || null,
        end_date_param: endDate?.toISOString() || null,
      });

      if (error) {
        throw error;
      }

      setPopularTags(data || []);
    } catch (err: any) {
      console.error('Error fetching popular tags:', err.message);
      setError(err.message || 'Gagal mengambil tag terpopuler.');
      toast.error(`Gagal mengambil tag terpopuler: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [limit, startDate, endDate]);

  useEffect(() => {
    fetchPopularTags();
  }, [fetchPopularTags]);

  return { popularTags, loading, error, refetch: fetchPopularTags };
}