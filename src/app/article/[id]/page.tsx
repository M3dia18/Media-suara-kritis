"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import Image from 'next/image';
import { Toaster, toast } from 'sonner';
import { CommentSection } from '@/components/article/CommentSection';
import { AdSidebar } from '@/components/layout/AdSidebar';
import { NewsArticle } from '@/hooks/use-news';
import { useAuth } from '@/hooks/use-auth';
import { BookmarkButton } from '@/components/article/BookmarkButton'; // Import BookmarkButton
import { Share2 } from 'lucide-react'; // Import Share2 icon
import { Button } from '@/components/ui/button'; // Import Button

export default function ArticlePage() {
  const params = useParams();
  const articleId = params.id as string;
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile, loading: authLoading } = useAuth();

  useEffect(() => {
    async function fetchArticleAndIncrementViews() {
      setLoading(true);
      setError(null);
      try {
        const { data, error } = await supabase
          .from('news')
          .select(`
            *,
            profiles(first_name, last_name)
          `)
          .eq('id', articleId)
          .single();

        if (error) {
          throw error;
        }
        setArticle(data);

        const { error: rpcError } = await supabase.rpc('increment_news_views', { news_id_param: articleId });

        if (rpcError) {
          console.error('Error incrementing views via RPC:', rpcError.message);
        } else {
          setArticle(prevArticle => prevArticle ? { ...prevArticle, views: (prevArticle.views || 0) + 1 } : null);
        }

      } catch (err: any) {
        console.error('Error fetching article:', err.message);
        setError('Gagal memuat artikel.');
        toast.error('Gagal memuat artikel.');
      } finally {
        setLoading(false);
      }
    }

    if (articleId) {
      fetchArticleAndIncrementViews();
    }
  }, [articleId]);

  const handleShare = async () => {
    if (navigator.share && article) {
      try {
        await navigator.share({
          title: article.title,
          text: 'Lihat berita menarik ini!',
          url: window.location.href,
        });
        toast.success('Artikel berhasil dibagikan!');
      } catch (error) {
        console.error('Error sharing:', error);
        toast.error('Gagal membagikan artikel.');
      }
    } else {
      toast.info('Fungsionalitas berbagi tidak didukung di browser ini.');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-main-content-bg p-4">
          <p>Memuat artikel...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-main-content-bg p-4">
          <p className="text-red-500">{error}</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-main-content-bg p-4">
          <p className="text-gray-500">Artikel tidak ditemukan.</p>
        </main>
        <Footer />
      </div>
    );
  }

  const formattedDate = article.news_date
    ? format(new Date(article.news_date), 'dd MMMM yyyy', { locale: localeId })
    : 'Tanggal tidak tersedia';
  const formattedTime = article.news_time || 'Waktu tidak tersedia';

  let authorDisplay: string;
  if (profile?.role === 'admin') {
    authorDisplay = article.author_id || "Redaksi";
  } else {
    authorDisplay = article.profiles?.first_name && article.profiles?.last_name
      ? `${article.profiles.first_name} ${article.profiles.last_name}`
      : article.profiles?.first_name || "Redaksi";
  }

  return (
    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">
      <Toaster richColors />
      <Header />
      <main className="flex min-h-[calc(100vh-var(--header-height)-var(--footer-height))] bg-main-content-bg">
        <AdSidebar position="left" />
        <div className="flex-grow container mx-auto px-8 py-8">
          <article className="bg-white p-8 rounded-lg shadow-md">
            <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">
              {article.title}
            </h1>
            <div className="text-gray-600 text-sm mb-6 flex items-center justify-between">
              <div>
                <span>{formattedDate}</span> | <span>{formattedTime} WIB</span>
                <span className="ml-2">| Oleh: {authorDisplay}</span>
                <span className="ml-2">| Dilihat: {article.views} kali</span>
              </div>
              <div className="flex items-center space-x-2">
                <BookmarkButton newsId={articleId} variant="outline" size="sm" showText={true} />
                <Button variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="h-4 w-4 mr-2" /> Bagikan
                </Button>
              </div>
            </div>

            {article.image_url && (
              <div className="relative w-full h-96 mb-6 rounded-lg overflow-hidden">
                <Image
                  src={article.image_url}
                  alt={article.photo_title || article.title}
                  fill
                  className="rounded-lg object-cover"
                  sizes="100vw"
                  priority={true}
                />
                {article.photo_title && (
                  <div className="absolute bottom-0 left-0 bg-black bg-opacity-50 text-white text-sm p-2 rounded-br-lg">
                    {article.photo_title}
                  </div>
                )}
              </div>
            )}

            <div
              className="prose prose-lg max-w-none text-gray-800 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </article>

          <CommentSection newsId={articleId} />
        </div>
        <AdSidebar position="right" />
      </main>
      <Footer />
    </div>
  );
}