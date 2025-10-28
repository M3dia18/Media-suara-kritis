"use client";

import React from 'react';
import { useNews } from '@/hooks/use-news';
import { ArticleListSection } from '@/components/main-content/ArticleListSection';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export function ArticlesBelowFeaturedFetcher() {
  const { news, loading, error } = useNews({
    limit: 3,
    offset: 3, // Skip the first 3 articles which might be used in the carousel
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  if (error) return <div className="text-center py-4 text-red-500">Error: {error}</div>;

  const formattedArticles = news.map(article => ({
    id: article.id,
    imageSrc: article.image_url || "https://via.placeholder.com/400x225/E0E0E0/808080?text=No+Image",
    category: article.category_slug?.toUpperCase() || "BERITA",
    title: article.title,
    date: article.news_date ? format(new Date(article.news_date), 'dd MMM yyyy', { locale: localeId }) : format(new Date(article.created_at), 'dd MMM yyyy', { locale: localeId }),
    author: article.profiles?.first_name && article.profiles?.last_name
      ? `${article.profiles.first_name} ${article.profiles.last_name}`
      : article.profiles?.first_name || "Redaksi", // Use first name or default
  }));

  return (
    <ArticleListSection title="" articles={formattedArticles} columns={3} showLoadMore={false} loading={loading} />
  );
}