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

const formSchema = z.object({
  revenue: z.coerce.number().min(0, "Pendapatan tidak boleh negatif.").optional(),
});

type NewsRevenueEditFormValues = z.infer<typeof formSchema>;

interface NewsRevenueEditFormProps {
  onSuccess: () => void;
  initialData?: {
    id: string;
    title: string;
    revenue: number;
  };
}

export function NewsRevenueEditForm({ onSuccess, initialData }: NewsRevenueEditFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<NewsRevenueEditFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      revenue: initialData?.revenue ?? undefined,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        revenue: initialData.revenue ?? undefined,
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: NewsRevenueEditFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola pendapatan artikel.');
      return;
    }
    if (!initialData?.id) {
      toast.error('ID artikel tidak ditemukan.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { revenue } = values;

      const { error: updateError } = await supabase
        .from('news')
        .update({
          revenue: revenue ?? null,
        })
        .eq('id', initialData.id);

      if (updateError) throw updateError;

      toast.success('Pendapatan artikel berhasil diperbarui!');
      onSuccess();
    } catch (err: any) {
      console.error('Error updating news revenue:', err.message);
      toast.error(`Gagal memperbarui pendapatan artikel: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola pendapatan artikel.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <p className="text-lg font-semibold text-gray-800">Artikel: {initialData?.title}</p>
        <FormField
          control={form.control}
          name="revenue"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Pendapatan Artikel</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 150000.00"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Total pendapatan yang dihasilkan oleh artikel ini.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : 'Perbarui Pendapatan'}
        </Button>
      </form>
    </Form>
  );
}