"use client";

import React, { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { Image as ImageIcon, XCircle } from 'lucide-react';
import { useImageUpload } from '@/hooks/use-image-upload';
import { useAuth } from '@/hooks/use-auth';

interface AdImageUploadFieldProps {
  initialImageUrl?: string | null;
}

export function AdImageUploadField({ initialImageUrl }: AdImageUploadFieldProps) {
  const form = useFormContext();
  const { user, profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const {
    imageUrl,
    uploading,
    handleImageUpload,
    handleRemoveImage,
    setImageUrl,
  } = useImageUpload({
    bucketName: 'ad-images',
    initialImageUrl: initialImageUrl,
    currentUser: user,
    isAdmin: isAdmin,
  });

  useEffect(() => {
    form.setValue('image_url', imageUrl || '');
  }, [imageUrl, form]);

  useEffect(() => {
    if (initialImageUrl) {
      setImageUrl(initialImageUrl);
    }
  }, [initialImageUrl, setImageUrl]);

  return (
    <FormItem>
      <FormLabel>Gambar Iklan (Opsional)</FormLabel>
      <FormControl>
        <div>
          {imageUrl ? (
            <div className="relative w-full h-48 mb-4 rounded-md overflow-hidden">
              <Image
                src={imageUrl}
                alt="Pratinjau Gambar Iklan"
                fill
                className="rounded-md object-cover"
                sizes="100vw"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 rounded-full"
                onClick={handleRemoveImage}
                disabled={uploading}
              >
                <XCircle className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:border-blue-500 transition-colors">
              <label htmlFor="ad-file-upload" className="flex flex-col items-center justify-center text-gray-500 cursor-pointer">
                {uploading ? (
                  <span>Mengunggah...</span>
                ) : (
                  <>
                    <ImageIcon className="h-8 w-8 mb-2" />
                    <span>Pilih gambar iklan</span>
                  </>
                )}
                <Input
                  id="ad-file-upload"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            </div>
          )}
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  );
}