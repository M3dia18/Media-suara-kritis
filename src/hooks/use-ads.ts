"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface AdItem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  target_url: string | null;
  start_date: string | null;
  end_date: string | null;
  ad_time: string | null;
  video_short_url: string | null;
  is_active: boolean;
  created_at: string;
  type: 'banner' | 'sponsored_marquee' | 'top_banner' | 'video_ad' | 'sticky_footer_ad';
  target_categories: string[] | null; // New field
  target_subcategories: string[] | null; // New field
}

interface UseAdsOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'created_at' | 'title' | 'start_date';
  sortOrder?: 'asc' | 'desc';
  type?: AdItem['type'];
  categorySlug?: string; // New option
  subcategorySlug?: string; // New option
}

export function useAds(options?: UseAdsOptions) {
  const {
    limit = 4,
    offset = 0,
    sortBy = 'created_at',
    sortOrder = 'desc',
    type,
    categorySlug, // Destructure new options
    subcategorySlug, // Destructure new options
  } = options || {};

  const [ads, setAds] = useState<AdItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAds = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const now = new Date().toISOString();
      let query = supabase
        .from('advertisements')
        .select('*')
        .eq('is_active', true)
        .or(`start_date.is.null,start_date.lte.${now}`)
        .or(`end_date.is.null,end_date.gte.${now}`);

      if (type) {
        query = query.eq('type', type);
      }

      // Filter by target_categories if provided
      if (categorySlug) {
        query = query.or(`target_categories.is.null,target_categories.cs.{"${categorySlug}"}`);
      }

      // Filter by target_subcategories if provided
      if (subcategorySlug) {
        query = query.or(`target_subcategories.is.null,target_subcategories.cs.{"${subcategorySlug}"}`);
      }

      query = query.order(sortBy, { ascending: sortOrder === 'asc' });
      query = query.limit(limit).range(offset, offset + limit - 1);

      const { data, error } = await query;

      if (error) {
        throw error;
      }
      setAds(data || []);
    } catch (err: any) {
      console.error('Error fetching ads:', err.message);
      setError(err.message || 'Gagal mengambil iklan.');
      toast.error(`Gagal mengambil iklan: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, sortBy, sortOrder, type, categorySlug, subcategorySlug]); // Add new dependencies

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  return { ads, loading, error, refetch: fetchAds };
}