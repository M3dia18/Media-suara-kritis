"use client";

import React, { useState } from 'react';
import { useNews } from '@/hooks/use-news';
import { ArticleListSection } from '@/components/main-content/ArticleListSection';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

const INITIAL_LIMIT = 3;
const LOAD_MORE_AMOUNT = 3;

export function HotIsuNusantaraFetcher() {
  const [currentLimit, setCurrentLimit] = useState(INITIAL_LIMIT);
  const { news, totalCount, loading, error } = useNews({
    categorySlug: 'nusantara', // Example: filter by 'nusantara' category
    limit: currentLimit,
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  const handleLoadMore = () => {
    setCurrentLimit(prevLimit => prevLimit + LOAD_MORE_AMOUNT);
  };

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

  const hasMoreArticles = news.length < totalCount;

  return (
    <ArticleListSection
      title="HOT ISU NUSANTARA"
      articles={formattedArticles}
      columns={3}
      showLoadMore={true}
      onLoadMore={handleLoadMore}
      hasMore={hasMoreArticles}
      loading={loading}
    />
  );
}