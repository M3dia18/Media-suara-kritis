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
import { QuickLinkItem } from '@/hooks/use-quick-links';

const formSchema = z.object({
  name: z.string().min(1, { message: 'Nama tautan wajib diisi.' }).max(100, { message: 'Nama tautan tidak boleh lebih dari 100 karakter.' }),
  href: z.string().min(1, { message: 'URL tautan wajib diisi.' }).url({ message: 'URL tautan tidak valid.' }),
  order_index: z.coerce.number().int().min(0, { message: 'Urutan harus angka positif.' }).optional(),
  is_active: z.boolean().default(true),
});

// Define input type for react-hook-form (before Zod's .default() is applied)
type QuickLinkFormInput = z.input<typeof formSchema>;
// Define output type for onSubmit (after Zod's .default() is applied)
type QuickLinkFormOutput = z.output<typeof formSchema>;

interface QuickLinkFormProps {
  onSuccess: () => void;
  initialData?: QuickLinkItem;
}

export function QuickLinkForm({ onSuccess, initialData }: QuickLinkFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<QuickLinkFormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || '',
      href: initialData?.href || '',
      order_index: initialData?.order_index ?? 0,
      is_active: initialData?.is_active ?? true,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name,
        href: initialData.href,
        order_index: initialData.order_index,
        is_active: initialData.is_active,
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: QuickLinkFormInput) => { // Changed to QuickLinkFormInput
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola tautan cepat.');
      return;
    }
    setIsSubmitting(true);
    try {
      // Use values directly, as is_active might be undefined if not explicitly set in form
      const { name, href, order_index, is_active } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('quick_links')
          .update({
            name,
            href,
            order_index,
            is_active: is_active ?? true, // Ensure boolean for DB, use default if undefined
            updated_at: new Date().toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('quick_links')
          .insert({
            name,
            href,
            order_index,
            is_active: is_active ?? true, // Ensure boolean for DB, use default if undefined
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Tautan cepat berhasil diperbarui!' : 'Tautan cepat berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting quick link:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} tautan cepat: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola tautan cepat.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Nama Tautan</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Tentang Kami" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="href"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">URL Tautan</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: /tentang-kami" {...field} />
              </FormControl>
              <FormDescription>
                Gunakan URL relatif untuk tautan internal (misal: `/tentang-kami`) atau URL lengkap untuk eksternal (misal: `https://google.com`).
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
                  Tentukan apakah tautan ini akan ditampilkan di situs.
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
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Tautan' : 'Tambah Tautan')}
        </Button>
      </form>
    </Form>
  );
}