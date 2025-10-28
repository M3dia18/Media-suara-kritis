"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface AboutUsSectionItem {
  id: string;
  title: string;
  content: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface UseAboutUsOptions {
  onlyActive?: boolean;
  sortBy?: 'order_index' | 'title' | 'created_at';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export function useAboutUs(options?: UseAboutUsOptions) {
  const {
    onlyActive = true,
    sortBy = 'order_index',
    sortOrder = 'asc',
    limit,
    offset,
  } = options || {};

  const [aboutUsSections, setAboutUsSections] = useState<AboutUsSectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAboutUsSections = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('about_us_sections').select('*');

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
      setAboutUsSections(data || []);
    } catch (err: any) {
      console.error('Error fetching about us sections:', err.message);
      setError(err.message || 'Gagal mengambil bagian tentang kami.');
      toast.error(`Gagal mengambil bagian tentang kami: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [onlyActive, sortBy, sortOrder, limit, offset]);

  useEffect(() => {
    fetchAboutUsSections();
  }, [fetchAboutUsSections]);

  return { aboutUsSections, loading, error, refetch: fetchAboutUsSections };
}