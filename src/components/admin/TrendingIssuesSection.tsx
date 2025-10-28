"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePopularTags } from '@/hooks/use-popular-tags';
import { useNews, NewsArticle } from '@/hooks/use-news';
import Link from 'next/link';
import { Tag, Newspaper } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface TrendingIssuesSectionProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

const NewsListItem: React.FC<{ article: NewsArticle }> = ({ article }) => {
  const formattedDate = article.news_date
    ? format(new Date(article.news_date), 'dd MMMM yyyy', { locale: localeId })
    : format(new Date(article.created_at), 'dd MMMM yyyy', { locale: localeId });

  return (
    <Link href={`/article/${article.id}`} passHref>
      <div className="flex items-start space-x-3 py-2 hover:bg-gray-50 rounded-md transition-colors cursor-pointer">
        <Newspaper className="h-4 w-4 text-gray-500 flex-shrink-0 mt-1" />
        <div className="flex flex-col">
          <h4 className="text-sm font-medium text-gray-800 leading-snug">
            {article.title}
          </h4>
          <span className="text-xs text-gray-500 mt-1">{formattedDate}</span>
        </div>
      </div>
    </Link>
  );
};

export function TrendingIssuesSection({ startDate, endDate, hideExportButtons = false }: TrendingIssuesSectionProps) {
  const { popularTags, loading: loadingTags, error: errorTags } = usePopularTags({ limit: 10, startDate, endDate }); // Fetch top 10 popular tags
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const {
    news: relatedNews,
    loading: loadingNews,
    error: errorNews,
  } = useNews({
    tag: selectedTag || undefined,
    limit: 5, // Show top 5 related news
    sortBy: 'created_at',
    sortOrder: 'desc',
    date: startDate || undefined, // Filter related news by start date if available
  });

  const handleTagClick = (tag: string) => {
    setSelectedTag(tag === selectedTag ? null : tag); // Toggle selection
  };

  return (
    <Card className="shadow-lg print:shadow-none print:border-0">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gray-900 print:text-lg flex items-center">
          <Tag className="mr-2 h-5 w-5 text-blue-700" /> Tren Isu Terkini
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loadingTags ? (
          <p className="text-center text-gray-500 py-4">Memuat isu-isu tren...</p>
        ) : errorTags ? (
          <p className="text-center text-red-500 py-4">Error: {errorTags}</p>
        ) : popularTags.length === 0 ? (
          <p className="text-center text-gray-500 py-4">Tidak ada isu yang sedang tren.</p>
        ) : (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Perbandingan Isu</h3>
            <div className="flex flex-wrap gap-2">
              {popularTags.map((tagItem) => (
                <Button
                  key={tagItem.tag}
                  variant={selectedTag === tagItem.tag ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleTagClick(tagItem.tag)}
                  className={cn(
                    "rounded-full text-sm px-4 py-2 h-auto",
                    selectedTag === tagItem.tag ? "bg-blue-700 text-white hover:bg-blue-800" : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  )}
                >
                  {tagItem.tag} ({tagItem.count})
                </Button>
              ))}
            </div>
          </div>
        )}

        {selectedTag && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Berita Terkait: &quot;{selectedTag}&quot;</h3>
            {loadingNews ? (
              <p className="text-center text-gray-500 py-4">Memuat berita terkait...</p>
            ) : errorNews ? (
              <p className="text-center text-red-500 py-4">Error: {errorNews}</p>
            ) : relatedNews.length === 0 ? (
              <p className="text-center text-gray-500 py-4">Tidak ada berita terkait untuk tag ini.</p>
            ) : (
              <ScrollArea className="h-60 pr-4">
                <div className="space-y-2">
                  {relatedNews.map((article) => (
                    <NewsListItem key={article.id} article={article} />
                  ))}
                </div>
                <ScrollBar />
              </ScrollArea>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}