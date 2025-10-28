"use client";

import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UseImageUploadOptions {
  bucketName: string;
  initialImageUrl?: string | null;
  currentUser: any | null; // Pass the current user object
  isAdmin: boolean; // Pass the admin status
}

export function useImageUpload({ bucketName, initialImageUrl, currentUser, isAdmin }: UseImageUploadOptions) {
  const [imageUrl, setImageUrl] = useState<string | null>(
    initialImageUrl ? initialImageUrl.replace('http://', 'https://') : null
  );
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) {
      if (isAdmin) toast.error('Anda harus memilih gambar untuk diunggah.');
      return;
    }

    setUploading(true);

    if (!currentUser) {
      if (isAdmin) toast.error('Anda harus login untuk mengunggah gambar.');
      setUploading(false);
      return;
    }

    const file = event.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${currentUser.id}/${fileName}`;

    try {
      // Directly upload the image to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false, // Set to false to prevent overwriting existing files with the same name
          contentType: file.type, // Use the file's actual content type
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      if (publicUrlData?.publicUrl) {
        const finalImageUrl = publicUrlData.publicUrl.replace('http://', 'https://');
        setImageUrl(finalImageUrl);
        if (isAdmin) toast.success('Gambar berhasil diunggah!');
      } else {
        throw new Error('Gagal mendapatkan URL publik gambar.');
      }
    } catch (error: any) {
      console.error('Error uploading image:', error.message);
      if (isAdmin) toast.error(`Gagal mengunggah gambar: ${error.message}`);
    } finally {
      setUploading(false);
    }
  }, [bucketName, currentUser, isAdmin]);

  const handleRemoveImage = useCallback(async () => {
    if (!imageUrl) return;

    setUploading(true);

    if (!currentUser) {
      if (isAdmin) toast.error('Anda harus login untuk menghapus gambar.');
      setUploading(false);
      return;
    }

    try {
      const urlParts = imageUrl.split('/');
      const bucketNameIndex = urlParts.indexOf(bucketName);
      const filePath = urlParts.slice(bucketNameIndex + 1).join('/');

      const pathUserId = filePath.split('/')[0];
      if (pathUserId !== currentUser.id) {
        if (isAdmin) toast.error('Anda tidak memiliki izin untuk menghapus gambar ini.');
        setUploading(false);
        return;
      }

      const { error: deleteError } = await supabase.storage
        .from(bucketName)
        .remove([filePath]);

      if (deleteError) {
        throw deleteError;
      }

      setImageUrl(null);
      if (isAdmin) toast.success('Gambar berhasil dihapus!');
    } catch (error: any) {
      console.error('Error deleting image:', error.message);
      if (isAdmin) toast.error(`Gagal menghapus gambar: ${error.message}`);
    } finally {
      setUploading(false);
    }
  }, [imageUrl, bucketName, currentUser, isAdmin]);

  return { imageUrl, uploading, handleImageUpload, handleRemoveImage, setImageUrl };
}