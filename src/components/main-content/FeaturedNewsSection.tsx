"use client";

import React from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Image from 'next/image'; // Import Image component for Next.js optimization
import Link from 'next/link'; // Import Link for navigation
import { useNews, NewsArticle } from '@/hooks/use-news'; // Import useNews hook and NewsArticle interface
import { format } from 'date-fns'; // Import format for date formatting
import { id as localeId } from 'date-fns/locale'; // Import Indonesian locale

interface FeaturedMainArticleProps {
  article: NewsArticle; // Pass the entire article object
}

const FeaturedMainArticle: React.FC<FeaturedMainArticleProps> = ({ article }) => {
  const formattedDate = article.news_date
    ? format(new Date(article.news_date), 'dd MMMM yyyy', { locale: localeId })
    : format(new Date(article.created_at), 'dd MMMM yyyy', { locale: localeId });
  const timeAgo = article.news_time || ''; // Use news_time if available

  return (
    <Link href={`/article/${article.id}`} passHref>
      <div className="relative w-full h-[400px] md:h-[500px] rounded-lg overflow-hidden cursor-pointer">
        {article.image_url && (
          <Image src={article.image_url} alt={article.title} fill className="w-full h-full object-cover" sizes="100vw" priority={true} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent"></div>

        <div className="absolute bottom-0 left-0 p-6 text-white z-10">
          <p className="text-sm mb-2">
            {formattedDate} {timeAgo && `| ${timeAgo} WIB`}
          </p>
          <h3 className="text-3xl md:text-4xl font-bold leading-tight mb-3 hover:text-blue-300">
            {article.title}
          </h3>
          {article.category_slug && (
            <Badge className="bg-blue-900 text-white px-3 py-1 text-xs font-semibold">
              {article.category_slug.toUpperCase()}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
};

export function FeaturedNewsSection() {
  // Fetch news that are marked as featured
  const { news: featuredCarouselArticles, loading, error } = useNews({ limit: 3, sortBy: 'created_at', sortOrder: 'desc', isFeatured: true });
  const [api, setApi] = React.useState<any>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  if (loading) return <div className="text-center py-8">Memuat berita unggulan...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (featuredCarouselArticles.length === 0) return <div className="text-center py-8 text-gray-500">Tidak ada berita unggulan.</div>;

  return (
    <section className="mb-8 relative">
      <Carousel setApi={setApi} className="w-full">
        <CarouselContent>
          {featuredCarouselArticles.map((article, index) => (
            <CarouselItem key={index}>
              <FeaturedMainArticle article={article} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/50 hover:bg-white text-gray-800" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/50 hover:bg-white text-gray-800" />
        {/* Indikator Halaman (Pagination Dots) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
          {Array.from({ length: count }).map((_, index) => (
            <span
              key={index}
              className={`h-2 w-2 rounded-full transition-colors duration-200 ${
                index + 1 === current ? 'bg-white' : 'bg-gray-400'
              } opacity-80`}
            ></span>
          ))}
        </div>
      </Carousel>
    </section>
  );
}