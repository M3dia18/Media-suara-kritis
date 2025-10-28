"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface SiteHealthMetricItem {
  id: string;
  metric_date: string;
  broken_links_count: number | null;
  page_load_speed_seconds: number | null;
  created_at: string;
}

interface UseSiteHealthMetricsOptions {
  startDate?: Date | null;
  endDate?: Date | null;
}

export function useSiteHealthMetrics(options?: UseSiteHealthMetricsOptions) {
  const { startDate, endDate } = options || {};

  const [metrics, setMetrics] = useState<SiteHealthMetricItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSiteHealthMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('site_health_metrics').select('*');

      if (startDate) {
        query = query.gte('metric_date', startDate.toISOString().split('T')[0]);
      }
      if (endDate) {
        query = query.lte('metric_date', endDate.toISOString().split('T')[0]);
      }

      query = query.order('metric_date', { ascending: true });

      const { data, error } = await query;

      if (error) {
        throw error;
      }
      setMetrics(data || []);
    } catch (err: any) {
      console.error('Error fetching site health metrics:', err.message);
      setError(err.message || 'Gagal mengambil metrik kesehatan situs.');
      toast.error(`Gagal mengambil metrik kesehatan situs: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchSiteHealthMetrics();
  }, [fetchSiteHealthMetrics]);

  return { metrics, loading, error, refetch: fetchSiteHealthMetrics };
}