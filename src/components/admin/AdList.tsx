"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Video, Search, Filter, Download } from 'lucide-react'; // Import Search and Filter icons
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
import { AdForm } from '@/components/ads/AdForm';
import { Toaster, toast } from 'sonner';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'; // Import Select components
import { Input } from '@/components/ui/input'; // Import Input component
import { exportToPdf } from '@/lib/utils'; // Import exportToPdf

interface AdItem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  target_url: string | null;
  start_date: string | null;
  end_date: string | null;
  ad_time: string | null;
  video_short_url: string | null;
  is_active: boolean;
  created_at: string;
  type: 'banner' | 'sponsored_marquee' | 'top_banner' | 'video_ad' | 'sticky_footer_ad';
  target_categories: string[] | null;
  target_subcategories: string[] | null;
}

export function AdList() {
  const { user, profile, loading: authLoading } = useAuth();
  const [ads, setAds] = useState<AdItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<AdItem | undefined>(undefined);

  // Filter states
  const [filterType, setFilterType] = useState<AdItem['type'] | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAds = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (!user) {
      setError('Anda harus login untuk melihat dan mengelola iklan Anda.');
      setLoading(false);
      return;
    }
    try {
      let query = supabase
        .from('advertisements')
        .select('*')
        .order('created_at', { ascending: false });

      // If user is not admin, only show their own ads
      if (profile && profile.role !== 'admin') {
        query = query.eq('user_id', user.id);
      }

      // Apply filters
      if (filterType !== 'all') {
        query = query.eq('type', filterType);
      }
      if (filterStatus === 'active') {
        query = query.eq('is_active', true);
      } else if (filterStatus === 'inactive') {
        query = query.eq('is_active', false);
      }
      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Supabase fetch error:', error);
        throw error;
      }
      setAds(data || []);
    } catch (err: any) {
      console.error('Error fetching ads in catch block:', err.message);
      setError(err.message || 'Gagal mengambil data iklan');
    } finally {
      setLoading(false);
    }
  }, [user, profile, filterType, filterStatus, searchTerm]); // Add filter dependencies

  useEffect(() => {
    if (!authLoading) {
      fetchAds();
    }
  }, [fetchAds, authLoading]);

  const handleAddAd = () => {
    setEditingAd(undefined);
    setIsDialogOpen(true);
  };

  const handleEditAd = (item: AdItem) => {
    setEditingAd(item);
    setIsDialogOpen(true);
  };

  const handleDeleteAd = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus iklan ini?')) {
      try {
        const { error } = await supabase
          .from('advertisements')
          .delete()
          .eq('id', id);

        if (error) throw error;
        toast.success('Iklan berhasil dihapus!');
        fetchAds();
      } catch (err: any) {
        console.error('Error deleting ad:', err.message);
        toast.error(`Gagal menghapus iklan: ${err.message}`);
      }
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    fetchAds();
  };

  const handleExportAdsPdf = () => {
    exportToPdf('ad-list-content', 'daftar_iklan.pdf');
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar iklan...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user) return <div className="text-center py-8 text-gray-500">Anda harus login untuk melihat dan mengelola iklan Anda.</div>;

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Daftar Iklan Anda</CardTitle>
          <div className="flex space-x-2">
            <Button onClick={handleAddAd} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Iklan Baru
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportAdsPdf} disabled={ads.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4 mb-6">
            {/* Search Input */}
            <div className="relative flex-grow max-w-sm">
              <Input
                placeholder="Cari berdasarkan judul..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            </div>

            {/* Filter by Type */}
            <Select value={filterType} onValueChange={(value: AdItem['type'] | 'all') => setFilterType(value)}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2 text-gray-500" />
                <SelectValue placeholder="Filter Tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Tipe</SelectItem>
                <SelectItem value="banner">Banner</SelectItem>
                <SelectItem value="sponsored_marquee">Sponsored Marquee</SelectItem>
                <SelectItem value="top_banner">Top Banner</SelectItem>
                <SelectItem value="video_ad">Video Ad</SelectItem>
                <SelectItem value="sticky_footer_ad">Sticky Footer Ad</SelectItem>
              </SelectContent>
            </Select>

            {/* Filter by Status */}
            <Select value={filterStatus} onValueChange={(value: 'all' | 'active' | 'inactive') => setFilterStatus(value)}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2 text-gray-500" />
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Tidak Aktif</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {ads.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada iklan yang ditemukan dengan filter ini.</p>
          ) : (
            <div id="ad-list-content" className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Gambar</TableHead>
                    <TableHead>Judul Iklan</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Kategori Target</TableHead>
                    <TableHead>Sub Kategori Target</TableHead>
                    <TableHead>Video Pendek</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead>URL Target</TableHead>
                    <TableHead>Tgl Mulai</TableHead>
                    <TableHead>Tgl Berakhir</TableHead>
                    <TableHead>Waktu Iklan</TableHead>
                    <TableHead>Aktif</TableHead>
                    <TableHead>Tgl Publikasi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ads.map((item, index) => (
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
                      <TableCell className="capitalize">{item.type.replace(/_/g, ' ')}</TableCell>
                      <TableCell>{item.target_categories?.join(', ') || 'Semua'}</TableCell>
                      <TableCell>{item.target_subcategories?.join(', ') || 'Semua'}</TableCell>
                      <TableCell>
                        {item.video_short_url ? (
                          <a href={item.video_short_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
                            <Video className="h-4 w-4 mr-1" /> Lihat
                          </a>
                        ) : 'N/A'}
                      </TableCell>
                      <TableCell>{item.description ? item.description.substring(0, 50) + '...' : 'N/A'}</TableCell>
                      <TableCell>
                        {item.target_url ? (
                          <a href={item.target_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            Kunjungi URL
                          </a>
                        ) : 'N/A'}
                      </TableCell>
                      <TableCell>{item.start_date ? format(new Date(item.start_date), 'dd MMM yyyy', { locale: id }) : 'N/A'}</TableCell>
                      <TableCell>{item.end_date ? format(new Date(item.end_date), 'dd MMM yyyy', { locale: id }) : 'N/A'}</TableCell>
                      <TableCell>{item.ad_time || 'N/A'}</TableCell>
                      <TableCell>{item.is_active ? 'Ya' : 'Tidak'}</TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMM yyyy HH:mm', { locale: id })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditAd(item)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteAd(item.id)}>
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
            <DialogTitle>{editingAd ? 'Edit Iklan' : 'Tambah Iklan Baru'}</DialogTitle>
            <DialogDescription>
              {editingAd ? 'Perbarui detail iklan.' : 'Isi detail untuk menambahkan iklan baru.'}
            </DialogDescription>
          </DialogHeader>
          <AdForm onSuccess={handleFormSuccess} initialData={editingAd} />
        </DialogContent>
      </Dialog>
    </>
  );
}