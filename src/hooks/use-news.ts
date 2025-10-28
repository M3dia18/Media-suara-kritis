"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  author_id: string | null;
  created_at: string;
  photo_title: string | null;
  news_date: string | null;
  news_time: string | null;
  category_slug: string | null;
  subcategory_slug: string | null;
  image_url: string | null;
  is_featured: boolean | null;
  views: number;
  tags: string[] | null; // Ensure tags are included
  profiles?: {
    first_name: string | null;
    last_name: string | null;
  } | null;
}

export interface UseNewsOptions {
  categorySlug?: string;
  subcategorySlug?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'created_at' | 'views';
  sortOrder?: 'asc' | 'desc';
  date?: Date;
  isFeatured?: boolean;
  searchTerm?: string;
  tag?: string; // New option for filtering by a single tag
}

export function useNews(options?: UseNewsOptions) {
  const {
    categorySlug,
    subcategorySlug,
    limit = 10,
    offset = 0,
    sortBy = 'created_at',
    sortOrder = 'desc',
    date,
    isFeatured,
    searchTerm,
    tag, // Destructure new tag option
  } = options || {};

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let countQuery = supabase.from('news').select('*', { count: 'exact', head: true });
      if (categorySlug) { countQuery = countQuery.eq('category_slug', categorySlug); }
      if (subcategorySlug) { countQuery = countQuery.eq('subcategory_slug', subcategorySlug); }
      if (date) { const formattedDate = date.toISOString().split('T')[0]; countQuery = countQuery.eq('news_date', formattedDate); }
      if (isFeatured !== undefined) { countQuery = countQuery.eq('is_featured', isFeatured); }
      if (searchTerm) { countQuery = countQuery.or(`title.ilike.%${searchTerm}%,content.ilike.%${searchTerm}%`); }
      if (tag) { countQuery = (countQuery as any).cs('tags', [tag]); } // Filter by tag using 'contains' operator // FIX: Added 'as any'
      
      const { count: initialCount, error: countError } = await countQuery;
      if (countError) throw countError;

      const actualTotalCount = initialCount || 0;
      setTotalCount(actualTotalCount);

      if (offset >= actualTotalCount && actualTotalCount > 0) {
        setNews([]);
        setLoading(false);
        return;
      }
      if (actualTotalCount === 0) {
        setNews([]);
        setLoading(false);
        return;
      }

      let dataQuery = supabase.from('news').select(`
        *,
        profiles(first_name, last_name)
      `);
      if (categorySlug) { dataQuery = dataQuery.eq('category_slug', categorySlug); }
      if (subcategorySlug) { dataQuery = dataQuery.eq('subcategory_slug', subcategorySlug); }
      if (date) { const formattedDate = date.toISOString().split('T')[0]; dataQuery = dataQuery.eq('news_date', formattedDate); }
      if (isFeatured !== undefined) { dataQuery = dataQuery.eq('is_featured', isFeatured); }
      if (searchTerm) { dataQuery = dataQuery.or(`title.ilike.%${searchTerm}%,content.ilike.%${searchTerm}%`); }
      if (tag) { dataQuery = (dataQuery as any).cs('tags', [tag]); } // Filter by tag using 'contains' operator // FIX: Added 'as any'

      dataQuery = dataQuery.order(sortBy, { ascending: sortOrder === 'asc' });
      dataQuery = dataQuery.range(offset, offset + limit - 1);

      const { data, error: dataError } = await dataQuery;

      if (dataError) {
        console.error('Supabase data query error:', dataError);
        if (Object.keys(dataError).length === 0 && dataError.constructor === Object) {
          console.error('Supabase data query error object is empty. This often indicates an RLS policy issue.');
          setError('Gagal mengambil berita. Ini mungkin disebabkan oleh masalah izin data. Silakan coba lagi atau hubungi dukungan.');
        } else {
          setError(dataError.message || 'Gagal mengambil berita. Silakan coba lagi atau hubungi dukungan.');
        }
        throw dataError;
      }
      setNews(data || []);

    } catch (err: any) {
      console.error('Raw error caught in useNews:', err);
      setError('Gagal mengambil berita. Silakan coba lagi atau hubungi dukungan.');
      toast.error('Gagal mengambil berita. Silakan coba lagi atau hubungi dukungan.');
    } finally {
      setLoading(false);
    }
  }, [categorySlug, subcategorySlug, limit, offset, sortBy, sortOrder, date, isFeatured, searchTerm, tag]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return { news, totalCount, loading, error, refetch: fetchNews };
}