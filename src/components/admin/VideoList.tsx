"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Video as VideoIcon } from 'lucide-react';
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
import { VideoForm } from '@/components/admin/VideoForm';
import { Toaster, toast } from 'sonner';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { useVideos, VideoItem } from '@/hooks/use-videos'; // Import useVideos

export function VideoList() {
  const { user, profile, loading: authLoading } = useAuth();
  const { videos, loading, error, refetch } = useVideos({ limit: 100 }); // Fetch all videos
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<VideoItem | undefined>(undefined);

  const handleAddVideo = () => {
    setEditingVideo(undefined);
    setIsDialogOpen(true);
  };

  const handleEditVideo = (item: VideoItem) => {
    setEditingVideo(item);
    setIsDialogOpen(true);
  };

  const handleDeleteVideo = async (id: string, imageUrl: string | null) => {
    if (confirm('Apakah Anda yakin ingin menghapus video ini?')) {
      try {
        // Delete image from storage if it exists (thumbnail)
        if (imageUrl) {
          const urlParts = imageUrl.split('/');
          const bucketNameIndex = urlParts.indexOf('video-images');
          const filePath = urlParts.slice(bucketNameIndex + 1).join('/');
          const { error: storageError } = await supabase.storage.from('video-images').remove([filePath]);
          if (storageError) throw storageError;
        }

        const { error } = await supabase
          .from('videos')
          .delete()
          .eq('id', id);

        if (error) throw error;
        toast.success('Video berhasil dihapus!');
        refetch(); // Refresh the list
      } catch (err: any) {
        console.error('Error deleting video:', err.message);
        toast.error(`Gagal menghapus video: ${err.message}`);
      }
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch(); // Refresh videos list
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar video...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user) return <div className="text-center py-8 text-gray-500">Anda harus login untuk melihat dan mengelola video Anda.</div>;

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Daftar Video</CardTitle>
          <Button onClick={handleAddVideo} className="bg-blue-700 hover:bg-blue-800 text-white">
            <PlusCircle className="mr-2 h-4 w-4" /> Tambah Video Baru
          </Button>
        </CardHeader>
        <CardContent>
          {videos.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada video yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Judul</TableHead>
                    <TableHead>Thumbnail</TableHead>
                    <TableHead>Durasi</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {videos.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-semibold">{item.title}</TableCell>
                      <TableCell>
                        {item.image_url ? (
                          <div className="relative w-20 h-12">
                            <Image src={item.image_url} alt={item.title} fill className="rounded-md object-cover" sizes="80px" />
                          </div>
                        ) : (
                          <span className="text-gray-400">Tidak ada thumbnail</span>
                        )}
                      </TableCell>
                      <TableCell className="flex items-center">
                        <VideoIcon className="h-4 w-4 mr-1 text-gray-600" /> {item.duration || 'N/A'}
                      </TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMM yyyy HH:mm', { locale: id })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditVideo(item)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteVideo(item.id, item.image_url)}>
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
            <DialogTitle>{editingVideo ? 'Edit Video' : 'Tambah Video Baru'}</DialogTitle>
            <DialogDescription>
              {editingVideo ? 'Perbarui detail video.' : 'Isi detail untuk menambahkan video baru.'}
            </DialogDescription>
          </DialogHeader>
          <VideoForm onSuccess={handleFormSuccess} initialData={editingVideo} />
        </DialogContent>
      </Dialog>
    </>
  );
}