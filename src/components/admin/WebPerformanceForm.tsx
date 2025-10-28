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
  daily_readers_vs_competitors: z.coerce.number().min(0, "Nilai tidak boleh negatif.").max(100, "Nilai tidak boleh lebih dari 100.").optional(),
  reach: z.coerce.number().int().min(0, "Nilai tidak boleh negatif.").optional(),
  impressions: z.coerce.number().int().min(0, "Nilai tidak boleh negatif.").optional(),
  created_at: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type WebPerformanceFormValues = z.infer<typeof formSchema>;

interface WebPerformanceFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    daily_readers_vs_competitors?: number | null;
    reach?: number | null;
    impressions?: number | null;
    created_at: string;
  };
}

export function WebPerformanceForm({ onSuccess, initialData }: WebPerformanceFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<WebPerformanceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      daily_readers_vs_competitors: initialData?.daily_readers_vs_competitors ?? undefined,
      reach: initialData?.reach ?? undefined,
      impressions: initialData?.impressions ?? undefined,
      created_at: initialData?.created_at ? new Date(initialData.created_at) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        daily_readers_vs_competitors: initialData.daily_readers_vs_competitors ?? undefined,
        reach: initialData.reach ?? undefined,
        impressions: initialData.impressions ?? undefined,
        created_at: new Date(initialData.created_at),
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: WebPerformanceFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik performa web.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { daily_readers_vs_competitors, reach, impressions, created_at } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('web_performance_metrics')
          .update({
            daily_readers_vs_competitors: daily_readers_vs_competitors ?? null,
            reach: reach ?? null,
            impressions: impressions ?? null,
            created_at: created_at.toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('web_performance_metrics')
          .insert({
            daily_readers_vs_competitors: daily_readers_vs_competitors ?? null,
            reach: reach ?? null,
            impressions: impressions ?? null,
            created_at: created_at.toISOString(),
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik performa web berhasil diperbarui!' : 'Metrik performa web berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting web performance metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik performa web: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik performa web.</div>;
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
          name="daily_readers_vs_competitors"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Pembaca Harian vs Pesaing (%)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 75.5"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Persentase pembaca harian dibandingkan dengan pesaing (0-100%).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reach"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jangkauan (Reach)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 1500000"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah unik pengguna yang melihat konten.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="impressions"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tayangan (Impressions)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 5000000"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah total berapa kali konten ditampilkan.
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