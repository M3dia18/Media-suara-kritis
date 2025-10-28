"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Newspaper, Download } from 'lucide-react';
import { useNews } from '@/hooks/use-news';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { exportToCsv, exportToPdf } from '@/lib/utils';

interface PopularArticlesListProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function PopularArticlesList({ startDate, endDate, hideExportButtons = false }: PopularArticlesListProps) {
  const { news: articles, loading, error } = useNews({
    limit: 10, // Show top 10 popular articles
    sortBy: 'views',
    sortOrder: 'desc',
    date: startDate || undefined, // Filter by date range if provided
  });

  const formattedArticles = articles.map(article => ({
    id: article.id,
    title: article.title,
    views: article.views,
    category: article.category_slug?.toUpperCase() || "BERITA",
    date: article.news_date ? format(new Date(article.news_date), 'dd MMM yyyy', { locale: localeId }) : format(new Date(article.created_at), 'dd MMM yyyy', { locale: localeId }),
  }));

  const handleExportCsv = () => {
    exportToCsv('popular_articles.csv', formattedArticles);
  };

  const handleExportPdf = () => {
    exportToPdf('popular-articles-list-content', 'popular_articles.pdf');
  };

  if (loading) return <div className="text-center py-8">Memuat artikel populer...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  return (
    <Card className="shadow-lg print:shadow-none print:border-0">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-bold text-gray-900 print:text-lg flex items-center">
          <Newspaper className="mr-2 h-5 w-5 text-blue-700" /> Konten Paling Populer
        </CardTitle>
        {!hideExportButtons && (
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={formattedArticles.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPdf} disabled={formattedArticles.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent id="popular-articles-list-content">
        {formattedArticles.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Tidak ada artikel populer yang ditemukan.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">No.</TableHead>
                  <TableHead>Judul Artikel</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Tayangan</TableHead>
                  <TableHead>Tanggal Publikasi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formattedArticles.map((article, index) => (
                  <TableRow key={article.id}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell className="font-semibold">
                      <Link href={`/article/${article.id}`} className="text-blue-600 hover:underline">
                        {article.title}
                      </Link>
                    </TableCell>
                    <TableCell>{article.category}</TableCell>
                    <TableCell>{article.views.toLocaleString()}</TableCell>
                    <TableCell>{article.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}