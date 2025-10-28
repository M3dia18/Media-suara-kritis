"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface InfographicItem {
  id: string;
  user_id: string | null;
  title: string;
  image_url: string | null;
  created_at: string;
}

interface UseInfographicsOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'created_at';
  sortOrder?: 'asc' | 'desc';
}

export function useInfographics(options?: UseInfographicsOptions) {
  const {
    limit = 3,
    offset = 0,
    sortBy = 'created_at',
    sortOrder = 'desc',
  } = options || {};

  const [infographics, setInfographics] = useState<InfographicItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInfographics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('infographics').select('*');

      query = query.order(sortBy, { ascending: sortOrder === 'asc' });
      query = query.limit(limit).range(offset, offset + limit - 1);

      const { data, error } = await query;

      if (error) {
        throw error;
      }
      setInfographics(data || []);
    } catch (err: any) {
      console.error('Error fetching infographics:', err.message);
      setError(err.message || 'Gagal mengambil infografik.');
      toast.error(`Gagal mengambil infografik: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, sortBy, sortOrder]);

  useEffect(() => {
    fetchInfographics();
  }, [fetchInfographics]);

  return { infographics, loading, error, refetch: fetchInfographics };
}