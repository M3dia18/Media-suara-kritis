"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface KeywordRankingItem {
  id: string;
  keyword: string;
  rank: number;
  url: string | null;
  search_engine: string;
  metric_date: string;
  created_at: string;
}

interface UseKeywordRankingsOptions {
  startDate?: Date | null;
  endDate?: Date | null;
  keyword?: string;
  searchEngine?: string;
}

export function useKeywordRankings(options?: UseKeywordRankingsOptions) {
  const { startDate, endDate, keyword, searchEngine } = options || {};

  const [rankings, setRankings] = useState<KeywordRankingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchKeywordRankings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('keyword_rankings').select('*');

      if (keyword) {
        query = query.ilike('keyword', `%${keyword}%`);
      }
      if (searchEngine) {
        query = query.eq('search_engine', searchEngine);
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
      setRankings(data || []);
    } catch (err: any) {
      console.error('Error fetching keyword rankings:', err.message);
      setError(err.message || 'Gagal mengambil peringkat kata kunci.');
      toast.error(`Gagal mengambil peringkat kata kunci: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, keyword, searchEngine]);

  useEffect(() => {
    fetchKeywordRankings();
  }, [fetchKeywordRankings]);

  return { rankings, loading, error, refetch: fetchKeywordRankings };
}