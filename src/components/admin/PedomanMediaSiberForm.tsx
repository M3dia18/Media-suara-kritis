"use client";

import React, { useState, useEffect } from 'react';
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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Switch } from '@/components/ui/switch';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { PedomanMediaSiberSectionItem } from '@/hooks/use-pedoman-media-siber';

const formSchema = z.object({
  title: z.string().min(1, { message: 'Judul wajib diisi.' }).max(255, { message: 'Judul tidak boleh lebih dari 255 karakter.' }),
  content: z.string().min(20, { message: 'Konten harus memiliki setidaknya 20 karakter.' }),
  order_index: z.coerce.number().int().min(0, { message: 'Urutan harus angka positif.' }).optional(),
  is_active: z.boolean().default(true),
});

type PedomanMediaSiberFormInput = z.input<typeof formSchema>;

interface PedomanMediaSiberFormProps {
  onSuccess: () => void;
  initialData?: PedomanMediaSiberSectionItem;
}

export function PedomanMediaSiberForm({ onSuccess, initialData }: PedomanMediaSiberFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isAdmin = profile?.role === 'admin'; // Determine isAdmin status

  const form = useForm<PedomanMediaSiberFormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialData?.title || '',
      content: initialData?.content || '',
      order_index: initialData?.order_index ?? 0,
      is_active: initialData?.is_active ?? true,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        title: initialData.title,
        content: initialData.content,
        order_index: initialData.order_index,
        is_active: initialData.is_active,
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: PedomanMediaSiberFormInput) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola bagian pedoman media siber.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { title, content, order_index, is_active } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('pedoman_media_siber_sections')
          .update({
            title,
            content,
            order_index,
            is_active: is_active ?? true,
            updated_at: new Date().toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('pedoman_media_siber_sections')
          .insert({
            title,
            content,
            order_index,
            is_active: is_active ?? true,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Bagian pedoman media siber berhasil diperbarui!' : 'Bagian pedoman media siber berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting pedoman media siber section:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} bagian pedoman media siber: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola bagian pedoman media siber.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Judul Bagian</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Prinsip-prinsip Utama, Koreksi dan Ralat" {...field} />
              </FormControl>
              <FormDescription>
                Judul untuk bagian ini (misalnya, Prinsip-prinsip Utama, Koreksi dan Ralat).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Konten</FormLabel>
              <FormControl>
                <RichTextEditor
                  value={field.value}
                  onChange={field.onChange}
                  currentUser={user} // Pass currentUser
                  isAdmin={isAdmin} // Pass isAdmin
                />
              </FormControl>
              <FormDescription>
                Isi konten untuk bagian ini.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="order_index"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Urutan Tampilan (Opsional)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="0"
                  {...field}
                  onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                />
              </FormControl>
              <FormDescription>
                Angka yang lebih kecil akan ditampilkan lebih dulu. Default 0.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="is_active"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Aktif</FormLabel>
                <FormDescription>
                  Tentukan apakah bagian ini akan ditampilkan di halaman 'Pedoman Media Siber'.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Bagian' : 'Tambah Bagian')}
        </Button>
      </form>
    </Form>
  );
}