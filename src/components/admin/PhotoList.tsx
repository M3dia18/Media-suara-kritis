"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Camera } from 'lucide-react';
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
import { PhotoForm } from '@/components/admin/PhotoForm';
import { Toaster, toast } from 'sonner';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { usePhotos, PhotoItem } from '@/hooks/use-photos'; // Import usePhotos

export function PhotoList() {
  const { user, profile, loading: authLoading } = useAuth();
  const { photos, loading, error, refetch } = usePhotos({ limit: 100 }); // Fetch all photos
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<PhotoItem | undefined>(undefined);

  const handleAddPhoto = () => {
    setEditingPhoto(undefined);
    setIsDialogOpen(true);
  };

  const handleEditPhoto = (item: PhotoItem) => {
    setEditingPhoto(item);
    setIsDialogOpen(true);
  };

  const handleDeletePhoto = async (id: string, imageUrl: string | null) => {
    if (confirm('Apakah Anda yakin ingin menghapus foto ini?')) {
      try {
        // Delete image from storage if it exists
        if (imageUrl) {
          const urlParts = imageUrl.split('/');
          const bucketNameIndex = urlParts.indexOf('photo-images');
          const filePath = urlParts.slice(bucketNameIndex + 1).join('/');
          const { error: storageError } = await supabase.storage.from('photo-images').remove([filePath]);
          if (storageError) throw storageError;
        }

        const { error } = await supabase
          .from('photos')
          .delete()
          .eq('id', id);

        if (error) throw error;
        toast.success('Foto berhasil dihapus!');
        refetch(); // Refresh the list
      } catch (err: any) {
        console.error('Error deleting photo:', err.message);
        toast.error(`Gagal menghapus foto: ${err.message}`);
      }
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch(); // Refresh photos list
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar foto...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user) return <div className="text-center py-8 text-gray-500">Anda harus login untuk melihat dan mengelola foto Anda.</div>;

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Daftar Foto</CardTitle>
          <Button onClick={handleAddPhoto} className="bg-blue-700 hover:bg-blue-800 text-white">
            <PlusCircle className="mr-2 h-4 w-4" /> Tambah Foto Baru
          </Button>
        </CardHeader>
        <CardContent>
          {photos.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada foto yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Judul</TableHead>
                    <TableHead>Gambar</TableHead>
                    <TableHead>Jumlah Foto</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {photos.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-semibold">{item.title}</TableCell>
                      <TableCell>
                        {item.image_url ? (
                          <div className="relative w-20 h-12">
                            <Image src={item.image_url} alt={item.title} fill className="rounded-md object-cover" sizes="80px" />
                          </div>
                        ) : (
                          <span className="text-gray-400">Tidak ada gambar</span>
                        )}
                      </TableCell>
                      <TableCell className="flex items-center">
                        <Camera className="h-4 w-4 mr-1 text-gray-600" /> {item.photo_count}
                      </TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMM yyyy HH:mm', { locale: id })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditPhoto(item)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeletePhoto(item.id, item.image_url)}>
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
            <DialogTitle>{editingPhoto ? 'Edit Foto' : 'Tambah Foto Baru'}</DialogTitle>
            <DialogDescription>
              {editingPhoto ? 'Perbarui detail foto.' : 'Isi detail untuk menambahkan foto baru.'}
            </DialogDescription>
          </DialogHeader>
          <PhotoForm onSuccess={handleFormSuccess} initialData={editingPhoto} />
        </DialogContent>
      </Dialog>
    </>
  );
}