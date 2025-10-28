"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CategoryArticleCard } from "@/components/category/CategoryArticleCard";
import { useNews } from "@/hooks/use-news";
import { useSearchParams } from "next/navigation";
import React, { Suspense } from "react"; // Import Suspense
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

// Create a separate component that uses useSearchParams
function SearchResultsContent() {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get('q') || '';

  const { news: articles, loading, error } = useNews({
    searchTerm: searchTerm,
    limit: 20,
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  if (loading) {
    return (
      <main className="flex-grow flex items-center justify-center bg-main-content-bg p-4">
        <p>Mencari artikel untuk &quot;{searchTerm}&quot;...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-grow flex items-center justify-center bg-main-content-bg p-4 text-red-500">
        <p>Error: {error}</p>
      </main>
    );
  }

  return (
    <main className="bg-main-content-bg min-h-[calc(100vh-var(--header-height)-var(--footer-height))]">
      <div className="container mx-auto px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Hasil Pencarian untuk &quot;{searchTerm}&quot;
        </h1>
        {articles.length === 0 ? (
          <p className="text-gray-500 text-center mt-8">Tidak ada artikel yang ditemukan untuk pencarian ini.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <CategoryArticleCard
                key={article.id}
                id={article.id}
                imageSrc={article.image_url || "https://via.placeholder.com/400x225/E0E0E0/808080?text=No+Image"}
                title={article.title}
                timeAgo={article.news_date ? format(new Date(article.news_date), 'dd MMMM yyyy', { locale: localeId }) : format(new Date(article.created_at), 'dd MMMM yyyy', { locale: localeId })}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function SearchResultsPage() {
  return (
    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">
      <Header />
      <Suspense fallback={
        <main className="flex-grow flex items-center justify-center bg-main-content-bg p-4">
          <p>Memuat hasil pencarian...</p>
        </main>
      }>
        <SearchResultsContent />
      </Suspense>
      <Footer />
    </div>
  );
}