"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Link as LinkIcon, Eye, EyeOff } from 'lucide-react';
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
import { QuickLinkForm } from '@/components/admin/QuickLinkForm';
import { Toaster, toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { useQuickLinks, QuickLinkItem } from '@/hooks/use-quick-links';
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

export function QuickLinkList() {
  const { user, profile, loading: authLoading } = useAuth();
  const { quickLinks, loading, error, refetch } = useQuickLinks({ onlyActive: false, sortBy: 'order_index' }); // Fetch all links, including inactive
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<QuickLinkItem | undefined>(undefined);

  const handleAddLink = () => {
    setEditingLink(undefined);
    setIsDialogOpen(true);
  };

  const handleEditLink = (item: QuickLinkItem) => {
    setEditingLink(item);
    setIsDialogOpen(true);
  };

  const handleDeleteLink = async (id: string) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus tautan cepat.');
      return;
    }
    try {
      const { error } = await supabase
        .from('quick_links')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Tautan cepat berhasil dihapus!');
      refetch();
    } catch (err: any) {
      console.error('Error deleting quick link:', err.message);
      toast.error(`Gagal menghapus tautan cepat: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch();
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar INFORMASI...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola INFORMASI.</div>;
  }

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Kelola INFORMASI</CardTitle>
          <Button onClick={handleAddLink} className="bg-blue-700 hover:bg-blue-800 text-white">
            <PlusCircle className="mr-2 h-4 w-4" /> Tambah Tautan Baru
          </Button>
        </CardHeader>
        <CardContent>
          {quickLinks.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada INFORMASI yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Nama Tautan</TableHead>
                    <TableHead>URL</TableHead>
                    <TableHead>Urutan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quickLinks.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-semibold">{item.name}</TableCell>
                      <TableCell>
                        <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
                          <LinkIcon className="h-4 w-4 mr-1" /> {item.href}
                        </a>
                      </TableCell>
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
                        <Button variant="ghost" size="icon" onClick={() => handleEditLink(item)} className="mr-2">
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus tautan cepat "{item.name}" secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteLink(item.id)}>Hapus</AlertDialogAction>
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingLink ? 'Edit INFORMASI' : 'Tambah INFORMASI Baru'}</DialogTitle>
            <DialogDescription>
              {editingLink ? 'Perbarui detail INFORMASI.' : 'Isi detail untuk menambahkan INFORMASI baru.'}
            </DialogDescription>
          </DialogHeader>
          <QuickLinkForm onSuccess={handleFormSuccess} initialData={editingLink} />
        </DialogContent>
      </Dialog>
    </>
  );
}