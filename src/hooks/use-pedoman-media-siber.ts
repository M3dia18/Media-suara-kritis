"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PedomanMediaSiberSectionItem {
  id: string;
  title: string;
  content: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface UsePedomanMediaSiberOptions {
  onlyActive?: boolean;
  sortBy?: 'order_index' | 'title' | 'created_at';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export function usePedomanMediaSiber(options?: UsePedomanMediaSiberOptions) {
  const {
    onlyActive = true,
    sortBy = 'order_index',
    sortOrder = 'asc',
    limit,
    offset,
  } = options || {};

  const [pedomanMediaSiberSections, setPedomanMediaSiberSections] = useState<PedomanMediaSiberSectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPedomanMediaSiberSections = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('pedoman_media_siber_sections').select('*');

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
      setPedomanMediaSiberSections(data || []);
    } catch (err: any) {
      console.error('Error fetching pedoman media siber sections:', err.message);
      setError(err.message || 'Gagal mengambil bagian pedoman media siber.');
      toast.error(`Gagal mengambil bagian pedoman media siber: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [onlyActive, sortBy, sortOrder, limit, offset]);

  useEffect(() => {
    fetchPedomanMediaSiberSections();
  }, [fetchPedomanMediaSiberSections]);

  return { pedomanMediaSiberSections, loading, error, refetch: fetchPedomanMediaSiberSections };
}