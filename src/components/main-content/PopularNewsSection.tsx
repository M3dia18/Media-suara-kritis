"use client";

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';
import { useNews } from '@/hooks/use-news';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

interface NewsItemProps {
  id: string;
  title: string;
  date: string;
}

const NewsItem: React.FC<NewsItemProps> = ({ id, title, date }) => (
  <div className="flex items-start space-x-3 py-3 border-b last:border-b-0 border-gray-200">
    <div className="flex flex-col">
      <Link href={`/article/${id}`} className="text-sm text-gray-800 hover:text-blue-700 leading-snug">
        {title}
      </Link>
      <span className="text-xs text-gray-500 mt-1">{date}</span>
    </div>
  </div>
);

export function PopularNewsSection() {
  // Fetch latest news
  const { news: latestNewsData, loading: loadingLatest, error: errorLatest } = useNews({
    limit: 5,
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  // Fetch popular news by views
  const { news: popularNewsData, loading: loadingPopular, error: errorPopular } = useNews({
    limit: 5,
    sortBy: 'views', // Sort by views for popular news
    sortOrder: 'desc',
  });

  const formatArticleForDisplay = (article: any) => ({
    id: article.id,
    title: article.title,
    date: article.news_date ? format(new Date(article.news_date), 'dd MMM yyyy', { locale: localeId }) : format(new Date(article.created_at), 'dd MMM yyyy', { locale: localeId }),
  });

  const formattedLatestNews = latestNewsData.map(formatArticleForDisplay);
  const formattedPopularNews = popularNewsData.map(formatArticleForDisplay);

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <Tabs defaultValue="latest" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-auto p-0 bg-gray-100 rounded-md mb-4">
          <TabsTrigger
            value="latest"
            className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md"
          >
            Terbaru
          </TabsTrigger>
          <TabsTrigger
            value="popular"
            className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md"
          >
            Terpopuler
          </TabsTrigger>
        </TabsList>
        <TabsContent value="latest">
          {loadingLatest ? (
            <p className="text-center text-gray-500 py-4">Memuat berita terbaru...</p>
          ) : errorLatest ? (
            <p className="text-center text-red-500 py-4">Error: {errorLatest}</p>
          ) : formattedLatestNews.length === 0 ? (
            <p className="text-center text-gray-500 py-4">Tidak ada berita terbaru.</p>
          ) : (
            <div className="space-y-2">
              {formattedLatestNews.map((item, index) => (
                <NewsItem key={item.id} id={item.id} title={item.title} date={item.date} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="popular">
          {loadingPopular ? (
            <p className="text-center text-gray-500 py-4">Memuat berita terpopuler...</p>
          ) : errorPopular ? (
            <p className="text-center text-red-500 py-4">Error: {errorPopular}</p>
          ) : formattedPopularNews.length === 0 ? (
            <p className="text-center text-gray-500 py-4">Tidak ada berita terpopuler.</p>
          ) : (
            <div className="space-y-2">
              {formattedPopularNews.map((item, index) => (
                <NewsItem key={item.id} id={item.id} title={item.title} date={item.date} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}