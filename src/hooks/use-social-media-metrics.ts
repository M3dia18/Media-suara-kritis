"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface SocialMediaMetricItem {
  id: string;
  created_at: string;
  metric_date: string;
  platform: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  clicks_count: number;
  follower_count: number;
  sentiment_score: number;
  positive_mentions: number;
  negative_mentions: number;
  neutral_mentions: number;
}

interface UseSocialMediaMetricsOptions {
  startDate?: Date | null;
  endDate?: Date | null;
  platform?: string;
}

export function useSocialMediaMetrics(options?: UseSocialMediaMetricsOptions) {
  const { startDate, endDate, platform } = options || {};

  const [metrics, setMetrics] = useState<SocialMediaMetricItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSocialMediaMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('social_media_metrics').select('*');

      if (platform) {
        query = query.eq('platform', platform);
      }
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
      console.error('Error fetching social media metrics:', err.message);
      setError(err.message || 'Gagal mengambil metrik media sosial.');
      toast.error(`Gagal mengambil metrik media sosial: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, platform]);

  useEffect(() => {
    fetchSocialMediaMetrics();
  }, [fetchSocialMediaMetrics]);

  return { metrics, loading, error, refetch: fetchSocialMediaMetrics };
}