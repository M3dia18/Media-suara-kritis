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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  total_visitors: z.coerce.number().int().min(0, "Total pengunjung tidak boleh negatif.").optional(),
  unique_visitors: z.coerce.number().int().min(0, "Pengunjung unik tidak boleh negatif.").optional(),
  bounce_rate: z.coerce.number().min(0, "Tingkat pentalan tidak boleh negatif.").max(100, "Tingkat pentalan tidak boleh lebih dari 100.").optional(),
  avg_session_duration_seconds: z.coerce.number().int().min(0, "Durasi sesi rata-rata tidak boleh negatif.").optional(),
  created_at: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type WebAnalyticsFormValues = z.infer<typeof formSchema>;

interface WebAnalyticsFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    total_visitors?: number | null;
    unique_visitors?: number | null;
    bounce_rate?: number | null;
    avg_session_duration_seconds?: number | null;
    created_at: string;
  };
}

export function WebAnalyticsForm({ onSuccess, initialData }: WebAnalyticsFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<WebAnalyticsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      total_visitors: initialData?.total_visitors ?? undefined,
      unique_visitors: initialData?.unique_visitors ?? undefined,
      bounce_rate: initialData?.bounce_rate ?? undefined,
      avg_session_duration_seconds: initialData?.avg_session_duration_seconds ?? undefined,
      created_at: initialData?.created_at ? new Date(initialData.created_at) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        total_visitors: initialData.total_visitors ?? undefined,
        unique_visitors: initialData.unique_visitors ?? undefined,
        bounce_rate: initialData.bounce_rate ?? undefined,
        avg_session_duration_seconds: initialData.avg_session_duration_seconds ?? undefined,
        created_at: new Date(initialData.created_at),
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: WebAnalyticsFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik analitik web.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { total_visitors, unique_visitors, bounce_rate, avg_session_duration_seconds, created_at } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('web_analytics_metrics')
          .update({
            total_visitors: total_visitors ?? null,
            unique_visitors: unique_visitors ?? null,
            bounce_rate: bounce_rate ?? null,
            avg_session_duration_seconds: avg_session_duration_seconds ?? null,
            created_at: created_at.toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('web_analytics_metrics')
          .insert({
            total_visitors: total_visitors ?? null,
            unique_visitors: unique_visitors ?? null,
            bounce_rate: bounce_rate ?? null,
            avg_session_duration_seconds: avg_session_duration_seconds ?? null,
            created_at: created_at.toISOString(),
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik analitik web berhasil diperbarui!' : 'Metrik analitik web berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting web analytics metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik analitik web: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik analitik web.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="created_at"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="font-bold">Tanggal Metrik</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pilih tanggal</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormDescription>
                Tanggal metrik ini dicatat.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="total_visitors"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Total Pengunjung</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 10000"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah total kunjungan ke situs.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="unique_visitors"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Pengunjung Unik</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 5000"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah pengunjung unik ke situs.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bounce_rate"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tingkat Pentalan (Bounce Rate) (%)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 45.5"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Persentase pengunjung yang keluar setelah melihat satu halaman (0-100%).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="avg_session_duration_seconds"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Durasi Sesi Rata-rata (detik)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 180"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Durasi rata-rata sesi pengunjung dalam detik.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Metrik' : 'Tambah Metrik')}
        </Button>
      </form>
    </Form>
  );
}