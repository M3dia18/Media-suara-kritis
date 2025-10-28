"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Download } from 'lucide-react'; // Import Download icon
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { NewsForm } from '@/components/admin/NewsForm';
import { Toaster, toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth'; // Import useAuth
import Image from 'next/image'; // Import Image
import { exportToPdf } from '@/lib/utils'; // Import exportToPdf

interface NewsItem {
  id: string;
  title: string;
  content: string;
  author_id: string | null;
  created_at: string;
  photo_title: string | null;
  news_date: string | null;
  news_time: string | null;
  category_slug: string | null;
  subcategory_slug: string | null;
  image_url: string | null; // Add image_url
}

export function NewsList() {
  const { user, profile, loading: authLoading } = useAuth(); // Use useAuth hook
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | undefined>(undefined);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false });

      // If user is not admin, only show their own news
      if (profile && profile.role !== 'admin' && user) {
        query = query.eq('author_id', user.id);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Supabase fetch error:', error);
        throw error;
      }
      setNews(data || []);
    } catch (err: any) {
      console.error('Error fetching news:', err.message);
      setError(err.message || 'Gagal mengambil data berita');
    } finally {
      setLoading(false);
    }
  }, [user, profile]); // Depend on user and profile for filtering

  useEffect(() => {
    if (!authLoading) { // Only fetch news once auth state is known
      fetchNews();
    }
  }, [fetchNews, authLoading]);

  const handleAddNews = () => {
    setEditingNews(undefined); // Clear any editing data
    setIsDialogOpen(true);
  };

  const handleEditNews = (item: NewsItem) => {
    setEditingNews(item);
    setIsDialogOpen(true);
  };

  const handleDeleteNews = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus berita ini?')) {
      try {
        const { error } = await supabase
          .from('news')
          .delete()
          .eq('id', id);

        if (error) throw error;
        toast.success('Berita berhasil dihapus!');
        fetchNews(); // Refresh the list
      } catch (err: any) {
        console.error('Error deleting news:', err.message);
        toast.error(`Gagal menghapus berita: ${err.message}`);
      }
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false); // Close dialog on success
    fetchNews(); // Refresh news list
  };

  const handleExportNewsPdf = () => {
    exportToPdf('news-list-content', 'daftar_berita.pdf');
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar berita...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Daftar Berita</CardTitle>
          <div className="flex space-x-2">
            <Button onClick={handleAddNews} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Berita Baru
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportNewsPdf} disabled={news.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {news.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada berita yang ditemukan.</p>
          ) : (
            <div id="news-list-content" className="overflow-x-auto"> {/* Added ID for PDF export */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Gambar</TableHead>
                    <TableHead>Judul</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Sub Kategori</TableHead>
                    <TableHead>Judul Foto</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Konten Singkat</TableHead>
                    <TableHead>Penulis (ID)</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {news.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>
                        {item.image_url ? (
                          <div className="relative w-20 h-12">
                            <Image src={item.image_url} alt={item.title} fill className="rounded-md object-cover" sizes="80px" />
                          </div>
                        ) : (
                          <span className="text-gray-400">Tidak ada gambar</span>
                        )}
                      </TableCell>
                      <TableCell className="font-semibold">{item.title}</TableCell>
                      <TableCell>{item.category_slug || 'N/A'}</TableCell>
                      <TableCell>{item.subcategory_slug || 'N/A'}</TableCell>
                      <TableCell>{item.photo_title || 'N/A'}</TableCell>
                      <TableCell>{item.news_date ? format(new Date(item.news_date), 'dd MMMM yyyy', { locale: id }) : 'N/A'}</TableCell>
                      <TableCell>{item.news_time || 'N/A'}</TableCell>
                      <TableCell>{item.content.substring(0, 100)}...</TableCell>
                      <TableCell className="text-gray-600">{item.author_id || 'N/A'}</TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMMM yyyy HH:mm', { locale: id })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditNews(item)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteNews(item.id)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingNews ? 'Edit Berita' : 'Tambah Berita Baru'}</DialogTitle>
            <DialogDescription>
              {editingNews ? 'Perbarui detail berita.' : 'Isi detail untuk menambahkan berita baru.'}
            </DialogDescription>
          </DialogHeader>
          <NewsForm onSuccess={handleFormSuccess} initialData={editingNews} />
        </DialogContent>
      </Dialog>
    </>
  );
}