"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Image as ImageIcon, XCircle } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { useImageUpload } from '@/hooks/use-image-upload'; // Import useImageUpload hook

const formSchema = z.object({
  title: z.string().min(5, {
    message: 'Judul infografik harus memiliki setidaknya 5 karakter.',
  }).max(255, {
    message: 'Judul infografik tidak boleh lebih dari 255 karakter.',
  }),
  image_url: z.string().optional(),
});

type InfographicFormValues = z.infer<typeof formSchema>;

interface InfographicFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    title: string;
    image_url?: string | null;
  };
}

export function InfographicForm({ onSuccess, initialData }: InfographicFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const isAdmin = profile?.role === 'admin';
  
  const {
    imageUrl,
    uploading,
    handleImageUpload,
    handleRemoveImage,
    setImageUrl,
  } = useImageUpload({
    bucketName: 'infographic-images', // Specify the bucket name for infographic images
    initialImageUrl: initialData?.image_url,
    currentUser: user, // Pass the current user
    isAdmin: isAdmin, // Pass the admin status
  });

  const defaultValues: InfographicFormValues = {
    title: initialData?.title || '',
    image_url: initialData?.image_url || undefined,
  };

  const form = useForm<InfographicFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  useEffect(() => {
    // Update form's image_url value when imageUrl from hook changes
    form.setValue('image_url', imageUrl || '');
  }, [imageUrl, form]);

  const onSubmit = async (values: InfographicFormValues) => {
    if (!user) {
      toast.error('Anda harus login untuk mengelola infografik.');
      return;
    }

    try {
      const { title, image_url } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('infographics')
          .update({
            title,
            image_url: image_url || null,
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('infographics')
          .insert({
            user_id: user.id,
            title,
            image_url: image_url || null,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Infografik berhasil diperbarui!' : 'Infografik berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting infographic:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} infografik: ${err.message}`);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user) return <div className="text-center py-8 text-red-500">Anda harus login untuk mengelola infografik.</div>;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Judul Infografik</FormLabel>
              <FormControl>
                <Input placeholder="Masukkan judul infografik" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="image_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gambar Infografik</FormLabel>
              <FormControl>
                <div>
                  {imageUrl ? (
                    <div className="relative w-full h-48 mb-4 rounded-md overflow-hidden">
                      <Image
                        src={imageUrl}
                        alt="Pratinjau Gambar Infografik"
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
                      <label htmlFor="infographic-file-upload" className="flex flex-col items-center justify-center text-gray-500 cursor-pointer">
                        {uploading ? (
                          <span>Mengunggah...</span>
                        ) : (
                          <>
                            <ImageIcon className="h-8 w-8 mb-2" />
                            <span>Pilih gambar infografik</span>
                          </>
                        )}
                        <Input
                          id="infographic-file-upload"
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
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={uploading}>
          {initialData?.id ? 'Perbarui Infografik' : 'Tambah Infografik'}
        </Button>
      </form>
    </Form>
  );
}