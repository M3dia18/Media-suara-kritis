"use client";

import React from 'react';
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { IndeksChannelSidebar } from "@/components/indeks/IndeksChannelSidebar";
import { IndeksArticleCard } from "@/components/indeks/IndeksArticleCard";
import { indeksCategories } from "@/lib/indeks-data";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useNews, UseNewsOptions } from '@/hooks/use-news';
import { id as localeId } from 'date-fns/locale';

const INITIAL_LIMIT = 15;
const LOAD_MORE_AMOUNT = 15;

export default function IndeksPage() {
  const [activeFilter, setActiveFilter] = React.useState<string>('terkini');
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [currentLimit, setCurrentLimit] = React.useState(INITIAL_LIMIT);

  // Reset limit when filter or date changes
  React.useEffect(() => {
    setCurrentLimit(INITIAL_LIMIT);
  }, [activeFilter, date]);

  const newsOptions: UseNewsOptions = React.useMemo(() => {
    if (activeFilter === 'terkini') {
      return { sortBy: 'created_at' as const, sortOrder: 'desc', limit: currentLimit, date: date };
    } else if (activeFilter === 'terpopuler') {
      return { sortBy: 'views' as const, sortOrder: 'desc', limit: currentLimit, date: date }; // Sort by views for 'terpopuler'
    } else {
      return { categorySlug: activeFilter, sortBy: 'created_at' as const, sortOrder: 'desc', limit: currentLimit, date: date };
    }
  }, [activeFilter, date, currentLimit]);

  const { news: articles, totalCount, loading, error } = useNews(newsOptions);

  const handleLoadMore = () => {
    setCurrentLimit(prevLimit => prevLimit + LOAD_MORE_AMOUNT);
  };

  const getTitle = () => {
    if (activeFilter === 'terkini') return 'Artikel Terkini';
    if (activeFilter === 'terpopuler') return 'Artikel Terpopuler';
    const category = indeksCategories.find(cat => cat.slug === activeFilter);
    return `Kategori ${category ? category.name.toUpperCase() : activeFilter.replace(/-/g, ' ').toUpperCase()}`;
  };

  const hasMoreArticles = articles.length < totalCount;

  return (
    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="bg-white min-h-[calc(100vh-var(--header-height)-var(--footer-height))]">
        <div className="container mx-auto px-8 py-8 flex">
          <div className="w-60 flex-shrink-0 py-6 pr-6 hidden lg:block">
            <div className="bg-gray-100 h-96 flex items-center justify-center text-gray-500 text-sm mb-6 rounded-lg border shadow-sm">
              ADVERTISEMENT
            </div>
            <div className="bg-gray-100 h-96 flex items-center justify-center text-gray-500 text-sm rounded-lg border shadow-sm">
              ADVERTISEMENT
            </div>
          </div>

          <div className="w-60 flex-shrink-0 py-6 pr-6">
            <IndeksChannelSidebar activeFilter={activeFilter} onFilterChange={setActiveFilter} />
          </div>

          <div className="flex-grow pl-6 bg-gray-50 p-6 rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 uppercase">
                {getTitle()}
              </h2>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-[200px] justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: localeId }) : <span>Pilih Tanggal</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    locale={localeId}
                  />
                </PopoverContent>
              </Popover>
            </div>
            {loading && articles.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Memuat artikel indeks...</p>
            ) : error ? (
              <p className="text-center text-red-500 py-8">Error: {error}</p>
            ) : articles.length === 0 ? (
              <p className="text-gray-500 text-center mt-8">Tidak ada artikel yang ditemukan untuk filter ini.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((article, index) => (
                  <IndeksArticleCard
                    key={index}
                    id={article.id}
                    imageSrc={article.image_url || "https://via.placeholder.com/150x100/E0E0E0/808080?text=No+Image"}
                    title={article.title}
                    category={article.category_slug?.toUpperCase() || "BERITA"}
                    timeAgo={article.news_date ? format(new Date(article.news_date), 'dd MMMM yyyy', { locale: localeId }) : format(new Date(article.created_at), 'dd MMMM yyyy', { locale: localeId })}
                  />
                ))}
              </div>
            )}
            {hasMoreArticles && (
              <div className="text-center mt-8">
                <Button
                  variant="outline"
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-6 py-2 rounded-md"
                  onClick={handleLoadMore}
                  disabled={loading}
                >
                  {loading ? 'Memuat...' : '+ Muat Lebih Banyak'}
                </Button>
              </div>
            )}
          </div>

          <div className="w-60 flex-shrink-0 py-6 pl-6 hidden lg:block">
            <div className="bg-gray-100 h-96 flex items-center justify-center text-gray-500 text-sm mb-6 rounded-lg border shadow-sm">
              ADVERTISEMENT
            </div>
            <div className="bg-gray-100 h-96 flex items-center justify-center text-gray-500 text-sm rounded-lg border shadow-sm">
              ADVERTISEMENT
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}