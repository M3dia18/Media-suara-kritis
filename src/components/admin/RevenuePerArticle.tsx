"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Newspaper, Download, Edit, DollarSign } from 'lucide-react';
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { exportToCsv, exportToPdf } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { NewsRevenueEditForm } from '@/components/admin/NewsRevenueEditForm'; // Import NewsRevenueEditForm
import { toast } from 'sonner';

interface RevenuePerArticleProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function RevenuePerArticle({ startDate, endDate, hideExportButtons = false }: RevenuePerArticleProps) {
  const { profile, loading: authLoading } = useAuth();
  const { newsRevenue, loading, error, refetch } = useAdminMetrics({ startDate, endDate });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<any | undefined>(undefined);

  const handleEditNewsRevenue = (article: any) => {
    setEditingNews(article);
    setIsDialogOpen(true);
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch();
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  if (profile && profile.role !== 'admin') {
    return null;
  }

  const formattedNewsRevenue = newsRevenue
    .filter(article => article.revenue > 0) // Only show articles with revenue
    .map(article => ({
      id: article.id,
      title: article.title,
      revenue: article.revenue,
      date: format(parseISO(article.created_at), 'dd MMM yyyy', { locale: localeId }),
    }))
    .sort((a, b) => b.revenue - a.revenue); // Sort by revenue descending

  const handleExportCsv = () => {
    exportToCsv('revenue_per_article.csv', formattedNewsRevenue);
  };

  const handleExportPdf = () => {
    exportToPdf('revenue-per-article-content', 'revenue_per_article.pdf');
  };

  return (
    <Card className="shadow-lg print:shadow-none print:border-0">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-bold text-gray-900 print:text-lg flex items-center">
          <DollarSign className="mr-2 h-5 w-5 text-blue-700" /> Pendapatan per Artikel
        </CardTitle>
        {!hideExportButtons && (
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={formattedNewsRevenue.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPdf} disabled={formattedNewsRevenue.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent id="revenue-per-article-content">
        {formattedNewsRevenue.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Tidak ada artikel dengan pendapatan yang ditemukan.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">No.</TableHead>
                  <TableHead>Judul Artikel</TableHead>
                  <TableHead>Pendapatan</TableHead>
                  <TableHead>Tanggal Publikasi</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formattedNewsRevenue.map((article, index) => (
                  <TableRow key={article.id}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell className="font-semibold">
                      <Link href={`/article/${article.id}`} className="text-blue-600 hover:underline">
                        {article.title}
                      </Link>
                    </TableCell>
                    <TableCell>{article.revenue.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}</TableCell>
                    <TableCell>{article.date}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEditNewsRevenue(article)} className="mr-2">
                        <Edit className="h-4 w-4 text-blue-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>Edit Pendapatan Artikel</DialogTitle>
            <DialogDescription>
              Perbarui pendapatan untuk artikel "{editingNews?.title}".
            </DialogDescription>
          </DialogHeader>
          <NewsRevenueEditForm onSuccess={handleFormSuccess} initialData={editingNews} />
        </DialogContent>
      </Dialog>
    </Card>
  );
}