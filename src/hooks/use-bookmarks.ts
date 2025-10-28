"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from './use-auth';
import { NewsArticle } from './use-news';

export interface BookmarkedNewsItem {
  id: string; // ID of the bookmark entry
  user_id: string;
  news_id: string;
  created_at: string;
  news: NewsArticle; // Nested news article details
}

export function useBookmarks() {
  const { user, loading: authLoading } = useAuth();
  const [bookmarks, setBookmarks] = useState<BookmarkedNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookmarks = useCallback(async () => {
    if (!user) {
      setBookmarks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('bookmarked_news')
        .select(`
          id,
          user_id,
          news_id,
          created_at,
          news (
            id,
            title,
            content,
            author_id,
            created_at,
            photo_title,
            news_date,
            news_time,
            category_slug,
            subcategory_slug,
            image_url,
            is_featured,
            views,
            tags
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setBookmarks(data as any as BookmarkedNewsItem[] || []); // FIX: Added 'as any as' for type assertion
    } catch (err: any) {
      console.error('Error fetching bookmarks:', err.message);
      setError(err.message || 'Gagal memuat artikel tersimpan.');
      toast.error(`Gagal memuat artikel tersimpan: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) {
      fetchBookmarks();
    } else if (!authLoading && !user) {
      setBookmarks([]);
      setLoading(false);
    }
  }, [fetchBookmarks, authLoading, user]);

  const addBookmark = useCallback(async (newsId: string) => {
    if (!user) {
      toast.error('Anda harus login untuk menyimpan artikel.');
      return;
    }
    try {
      const { data, error } = await supabase
        .from('bookmarked_news')
        .insert({ user_id: user.id, news_id: newsId }) // FIX: Corrected typo from news_id to newsId
        .select(`
          id,
          user_id,
          news_id,
          created_at,
          news (
            id,
            title,
            content,
            author_id,
            created_at,
            photo_title,
            news_date,
            news_time,
            category_slug,
            subcategory_slug,
            image_url,
            is_featured,
            views,
            tags
          )
        `)
        .single();

      if (error) {
        if (error.code === '23505') { // Unique violation code
          toast.info('Artikel ini sudah tersimpan.');
        } else {
          throw error;
        }
      } else if (data) {
        setBookmarks(prev => [data as any as BookmarkedNewsItem, ...prev]); // FIX: Added 'as any as' for type assertion
        toast.success('Artikel berhasil disimpan!');
      }
    } catch (err: any) {
      console.error('Error adding bookmark:', err.message);
      toast.error(`Gagal menyimpan artikel: ${err.message}`);
    }
  }, [user]);

  const removeBookmark = useCallback(async (newsId: string) => {
    if (!user) {
      toast.error('Anda harus login untuk menghapus bookmark.');
      return;
    }
    try {
      const { error } = await supabase
        .from('bookmarked_news')
        .delete()
        .eq('user_id', user.id)
        .eq('news_id', newsId);

      if (error) throw error;

      setBookmarks(prev => prev.filter(b => b.news_id !== newsId));
      toast.success('Artikel berhasil dihapus dari daftar simpan.');
    } catch (err: any) {
      console.error('Error removing bookmark:', err.message);
      toast.error(`Gagal menghapus artikel dari daftar simpan: ${err.message}`);
    }
  }, [user]);

  const isBookmarked = useCallback((newsId: string) => {
    return bookmarks.some(b => b.news_id === newsId);
  }, [bookmarks]);

  return {
    bookmarks,
    loading,
    error,
    fetchBookmarks,
    addBookmark,
    removeBookmark,
    isBookmarked,
  };
}