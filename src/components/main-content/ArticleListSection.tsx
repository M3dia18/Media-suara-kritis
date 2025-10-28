import React from 'react';
import { SmallArticleCard } from '@/components/main-content/SmallArticleCard'; // Reusing SmallArticleCard
import { Button } from '@/components/ui/button';
import { ArticleCardSkeleton } from '@/components/skeletons/ArticleCardSkeleton'; // Import ArticleCardSkeleton

interface ArticleItem {
  id: string; // Added id prop
  imageSrc: string;
  category: string;
  title: string;
  date: string;
  author?: string; // Optional author for SmallArticleCard
}

interface ArticleListSectionProps {
  title: string;
  articles: ArticleItem[];
  columns?: number; // Number of columns for the grid, default to 3
  showLoadMore?: boolean;
  onLoadMore?: () => void; // New prop for loading more articles
  hasMore?: boolean; // New prop to indicate if there are more articles to load
  loading?: boolean; // New prop for loading state
}

export function ArticleListSection({ title, articles, columns = 3, showLoadMore = false, onLoadMore, hasMore, loading }: ArticleListSectionProps) {
  const skeletonCount = columns * 2; // Show a few skeletons while loading

  return (
    <section className="mb-8">
      <h3 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-red-700 pb-2 uppercase">
        {title}
      </h3>
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${columns} gap-6`}>
        {loading ? (
          Array.from({ length: skeletonCount }).map((_, index) => (
            <ArticleCardSkeleton key={index} />
          ))
        ) : articles.length === 0 ? (
          <p className="text-gray-500 text-center col-span-full py-4">Tidak ada artikel yang ditemukan.</p>
        ) : (
          articles.map((article, index) => (
            <SmallArticleCard
              key={index}
              id={article.id} // Pass the id prop
              imageSrc={article.imageSrc}
              category={article.category}
              title={article.title}
              date={article.date}
              author={article.author || "Redaksi"} // Default author if not provided
            />
          ))
        )}
      </div>
      {showLoadMore && hasMore && !loading && ( // Only show if showLoadMore is true AND there are more articles AND not loading
        <div className="text-center mt-6">
          <Button
            variant="outline"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-6 py-2 rounded-md"
            onClick={onLoadMore} // Call onLoadMore when clicked
            disabled={loading}
          >
            + Selengkapnya
          </Button>
        </div>
      )}
    </section>
  );
}