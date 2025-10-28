"use client";

import React, { useState } from 'react';
import { useNews } from '@/hooks/use-news';
import { ArticleListSection } from '@/components/main-content/ArticleListSection';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

const INITIAL_LIMIT = 3;
const LOAD_MORE_AMOUNT = 3;

export function OpiniNewsFetcher() {
  const [currentLimit, setCurrentLimit] = useState(INITIAL_LIMIT);
  const { news, totalCount, loading, error } = useNews({
    categorySlug: 'opini', // Assuming 'opini' is a category slug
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
    imageSrc: article.image_url || "https://via.placeholder.com/100x70/E0E0E0/808080?text=Opini",
    category: article.category_slug?.toUpperCase() || "OPINI",
    title: article.title,
    date: article.profiles?.first_name && article.profiles?.last_name
      ? `${article.profiles.first_name} ${article.profiles.last_name}`
      : article.profiles?.first_name || "Redaksi", // For 'Opini', 'date' might be the author's name
  }));

  const hasMoreArticles = news.length < totalCount;

  return (
    <ArticleListSection
      title="OPINI"
      articles={formattedArticles}
      columns={3}
      showLoadMore={true}
      onLoadMore={handleLoadMore}
      hasMore={hasMoreArticles}
      loading={loading}
    />
  );
}