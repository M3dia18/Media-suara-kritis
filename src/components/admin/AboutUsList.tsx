"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Eye, EyeOff, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AboutUsForm } from '@/components/admin/AboutUsForm';
import { Toaster, toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { useAboutUs, AboutUsSectionItem } from '@/hooks/use-about-us';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function AboutUsList() {
  const { user, profile, loading: authLoading } = useAuth();
  const { aboutUsSections, loading, error, refetch } = useAboutUs({ onlyActive: false, sortBy: 'order_index' });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AboutUsSectionItem | undefined>(undefined);

  const handleAddItem = () => {
    setEditingItem(undefined);
    setIsDialogOpen(true);
  };

  const handleEditItem = (item: AboutUsSectionItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDeleteItem = async (id: string, title: string) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus bagian tentang kami.');
      return;
    }
    try {
      const { error } = await supabase
        .from('about_us_sections')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success(`Bagian "${title}" berhasil dihapus!`);
      refetch();
    } catch (err: any) {
      console.error('Error deleting about us section:', err.message);
      toast.error(`Gagal menghapus bagian tentang kami: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch();
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar bagian 'Tentang Kami'...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola bagian 'Tentang Kami'.</div>;
  }

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Kelola Bagian 'Tentang Kami'</CardTitle>
          <Button onClick={handleAddItem} className="bg-blue-700 hover:bg-blue-800 text-white">
            <PlusCircle className="mr-2 h-4 w-4" /> Tambah Bagian Baru
          </Button>
        </CardHeader>
        <CardContent>
          {aboutUsSections.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada bagian 'Tentang Kami' yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Judul Bagian</TableHead>
                    <TableHead>Konten Singkat</TableHead>
                    <TableHead>Urutan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {aboutUsSections.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-semibold">{item.title}</TableCell>
                      <TableCell className="max-w-xs truncate" dangerouslySetInnerHTML={{ __html: item.content.substring(0, 100) + '...' }} />
                      <TableCell>{item.order_index}</TableCell>
                      <TableCell>
                        {item.is_active ? (
                          <span className="flex items-center text-green-600">
                            <Eye className="h-4 w-4 mr-1" /> Aktif
                          </span>
                        ) : (
                          <span className="flex items-center text-red-600">
                            <EyeOff className="h-4 w-4 mr-1" /> Tidak Aktif
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMM yyyy HH:mm', { locale: localeId })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditItem(item)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus bagian "{item.title}" secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteItem(item.id, item.title)}>Hapus</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Bagian ' : 'Tambah Bagian Baru '}'Tentang Kami'</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Perbarui detail bagian tentang kami.' : 'Isi detail untuk menambahkan bagian baru tentang kami.'}
            </DialogDescription>
          </DialogHeader>
          <AboutUsForm onSuccess={handleFormSuccess} initialData={editingItem} />
        </DialogContent>
      </Dialog>
    </>
  );
}