"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';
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
import { useAuth } from '@/hooks/use-auth'; // Import useAuth

interface ImageFile {
  name: string;
  path: string;
  url: string;
}

export function ImageGallery() {
  const { user, profile, loading: authLoading } = useAuth(); // Use useAuth hook
  const [images, setImages] = useState<ImageFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchImages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let listOptions: { limit: number; offset: number; sortBy: { column: string; order: 'asc' | 'desc' } } = {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' },
      };

      // If user is not admin, filter images by their user ID prefix
      let pathPrefix = '';
      if (profile && profile.role !== 'admin' && user) {
        pathPrefix = `${user.id}/`;
      }

      const { data, error } = await supabase.storage.from('news-images').list(pathPrefix, listOptions);

      if (error) throw error;

      const fetchedImages: ImageFile[] = [];
      for (const file of data) {
        if (file.name !== '.emptyFolderPlaceholder') {
          const { data: publicUrlData } = supabase.storage.from('news-images').getPublicUrl(`${pathPrefix}${file.name}`);
          if (publicUrlData?.publicUrl) {
            fetchedImages.push({
              name: file.name,
              path: `${pathPrefix}${file.name}`,
              url: publicUrlData.publicUrl,
            });
          }
        }
      }
      setImages(fetchedImages);
    } catch (err: any) {
      console.error('Error fetching images:', err.message);
      setError(err.message || 'Gagal mengambil gambar');
      toast.error(`Gagal mengambil gambar: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [user, profile]); // Depend on user and profile for filtering

  useEffect(() => {
    if (!authLoading) { // Only fetch images once auth state is known
      fetchImages();
    }
  }, [fetchImages, authLoading]);

  const handleDeleteImage = async (imagePath: string) => {
    try {
      const { error } = await supabase.storage.from('news-images').remove([imagePath]);

      if (error) throw error;

      toast.success('Gambar berhasil dihapus!');
      fetchImages(); // Muat ulang daftar gambar
    } catch (err: any) {
      console.error('Error deleting image:', err.message);
      toast.error(`Gagal menghapus gambar: ${err.message}`);
    }
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat galeri gambar...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user) return <div className="text-center py-8 text-gray-500">Anda harus login untuk melihat dan mengelola galeri gambar Anda.</div>;


  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-900">Galeri Gambar</CardTitle>
      </CardHeader>
      <CardContent>
        {images.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Tidak ada gambar yang diunggah.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {images.map((image) => (
              <div key={image.path} className="relative group overflow-hidden rounded-md shadow-sm border">
                <div className="relative w-full h-32"> {/* Wrapper div for Image */}
                  <Image
                    src={image.url}
                    alt={image.name}
                    fill
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                  />
                </div>
                <div className="p-2 text-sm text-gray-700 truncate">{image.name}</div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tindakan ini tidak dapat dibatalkan. Ini akan menghapus gambar secara permanen dari penyimpanan.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Batal</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteImage(image.path)}>Hapus</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}