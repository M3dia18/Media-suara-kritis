"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface QuickLinkItem {
  id: string;
  name: string;
  href: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface UseQuickLinksOptions {
  onlyActive?: boolean;
  sortBy?: 'order_index' | 'name' | 'created_at';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export function useQuickLinks(options?: UseQuickLinksOptions) {
  const {
    onlyActive = true,
    sortBy = 'order_index',
    sortOrder = 'asc',
    limit,
    offset,
  } = options || {};

  const [quickLinks, setQuickLinks] = useState<QuickLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuickLinks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('quick_links').select('*');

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
      setQuickLinks(data || []);
    } catch (err: any) {
      console.error('Error fetching quick links:', err.message);
      setError(err.message || 'Gagal mengambil tautan cepat.');
      toast.error(`Gagal mengambil tautan cepat: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [onlyActive, sortBy, sortOrder, limit, offset]);

  useEffect(() => {
    fetchQuickLinks();
  }, [fetchQuickLinks]);

  return { quickLinks, loading, error, refetch: fetchQuickLinks };
}