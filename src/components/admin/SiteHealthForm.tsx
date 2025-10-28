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
import { SiteHealthMetricItem } from '@/hooks/use-site-health-metrics';

const formSchema = z.object({
  broken_links_count: z.coerce.number().int().min(0, "Jumlah tautan rusak tidak boleh negatif.").optional(),
  page_load_speed_seconds: z.coerce.number().min(0, "Kecepatan muat halaman tidak boleh negatif.").optional(),
  metric_date: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type SiteHealthFormValues = z.infer<typeof formSchema>;

interface SiteHealthFormProps {
  onSuccess: () => void;
  initialData?: SiteHealthMetricItem;
}

export function SiteHealthForm({ onSuccess, initialData }: SiteHealthFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SiteHealthFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      broken_links_count: initialData?.broken_links_count ?? undefined,
      page_load_speed_seconds: initialData?.page_load_speed_seconds ?? undefined,
      metric_date: initialData?.metric_date ? new Date(initialData.metric_date) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        broken_links_count: initialData.broken_links_count ?? undefined,
        page_load_speed_seconds: initialData.page_load_speed_seconds ?? undefined,
        metric_date: new Date(initialData.metric_date),
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: SiteHealthFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik kesehatan situs.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { broken_links_count, page_load_speed_seconds, metric_date } = values;
      const formattedMetricDate = format(metric_date, 'yyyy-MM-dd');

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('site_health_metrics')
          .update({
            broken_links_count: broken_links_count ?? null,
            page_load_speed_seconds: page_load_speed_seconds ?? null,
            metric_date: formattedMetricDate,
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('site_health_metrics')
          .insert({
            broken_links_count: broken_links_count ?? null,
            page_load_speed_seconds: page_load_speed_seconds ?? null,
            metric_date: formattedMetricDate,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik kesehatan situs berhasil diperbarui!' : 'Metrik kesehatan situs berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting site health metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik kesehatan situs: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik kesehatan situs.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="metric_date"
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
          name="broken_links_count"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Tautan Rusak</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 5"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah tautan yang rusak di situs.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="page_load_speed_seconds"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Kecepatan Muat Halaman (detik)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 2.5"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Waktu rata-rata yang dibutuhkan untuk memuat halaman (dalam detik).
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