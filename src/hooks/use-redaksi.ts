"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface RedaksiSectionItem {
  id: string;
  title: string;
  content: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface UseRedaksiOptions {
  onlyActive?: boolean;
  sortBy?: 'order_index' | 'title' | 'created_at';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export function useRedaksi(options?: UseRedaksiOptions) {
  const {
    onlyActive = true,
    sortBy = 'order_index',
    sortOrder = 'asc',
    limit,
    offset,
  } = options || {};

  const [redaksiSections, setRedaksiSections] = useState<RedaksiSectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRedaksiSections = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('redaksi_sections').select('*');

      if (onlyActive) {
        query = query.eq('is_active', true);
      }

      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      if (limit !== undefined) {
        query = query.limit(limit);
      }
      if (offset !== undefined) {
        query = query.range(offset, offset + (limit || 0) - 1);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }
      setRedaksiSections(data || []);
    } catch (err: any) {
      console.error('Error fetching redaksi sections:', err.message);
      setError(err.message || 'Gagal mengambil bagian redaksi.');
      toast.error(`Gagal mengambil bagian redaksi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [onlyActive, sortBy, sortOrder, limit, offset]);

  useEffect(() => {
    fetchRedaksiSections();
  }, [fetchRedaksiSections]);

  return { redaksiSections, loading, error, refetch: fetchRedaksiSections };
}