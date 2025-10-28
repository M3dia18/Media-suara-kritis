"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CategorySidebar } from "@/components/category/CategorySidebar";
import { CategoryArticleCard } from "@/components/category/CategoryArticleCard";
import { useNews, UseNewsOptions } from "@/hooks/use-news";
import { useParams } from "next/navigation";
import React from "react";
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { categorySubcategories } from "@/lib/category-data"; // Import categorySubcategories

export default function CategoryPage() {
  const params = useParams();
  const categorySlug = params.category as string;

  const categoryName = categorySlug.charAt(0).toUpperCase() + categorySlug.slice(1).replace(/-/g, ' ');

  // Fetch articles using useNews hook for the main category
  const newsOptions: UseNewsOptions = React.useMemo(() => {
    const options: UseNewsOptions = {
      categorySlug: categorySlug,
      limit: 12, // Adjust limit as needed
      sortBy: 'created_at',
      sortOrder: 'desc',
    };
    console.log('CategoryPage: Calling useNews with options:', options);
    return options;
  }, [categorySlug]);

  const { news: articles, loading, error } = useNews(newsOptions);

  // Check if the category slug exists in our data
  const categoryExists = Object.keys(categorySubcategories).includes(categorySlug);

  if (!categoryExists) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-category-page-bg p-4 text-white">
          <p className="text-red-500">Kategori &quot;{categoryName}&quot; tidak ditemukan.</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-category-page-bg p-4 text-white">
          <p>Memuat artikel kategori...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-category-page-bg p-4 text-red-500">
          <p>Error: {error}</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="bg-category-page-bg text-white min-h-[calc(100vh-250px)]">
        <div className="container mx-auto px-8 py-8 flex">
          <CategorySidebar categorySlug={categorySlug} />
          <div className="flex-grow pl-6 border-l border-gray-700">
            <h2 className="text-2xl font-bold mb-6 uppercase">Terkini {categoryName}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article, index) => (
                <CategoryArticleCard
                  key={index}
                  id={article.id}
                  imageSrc={article.image_url || "https://via.placeholder.com/400x225/E0E0E0/808080?text=No+Image"}
                  title={article.title}
                  timeAgo={article.news_date ? format(new Date(article.news_date), 'dd MMMM yyyy', { locale: localeId }) : format(new Date(article.created_at), 'dd MMMM yyyy', { locale: localeId })}
                />
              ))}
            </div>
            {articles.length === 0 && (
              <p className="text-gray-400 text-center mt-8">Tidak ada artikel yang ditemukan untuk kategori ini.</p>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}