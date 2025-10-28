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
  click_through_rate: z.coerce.number().min(0, "Nilai tidak boleh negatif.").max(100, "Nilai tidak boleh lebih dari 100.").optional(),
  conversion_rate: z.coerce.number().min(0, "Nilai tidak boleh negatif.").max(100, "Nilai tidak boleh lebih dari 100.").optional(),
  impressions: z.coerce.number().int().min(0, "Jumlah tayangan tidak boleh negatif.").optional(), // Added
  revenue: z.coerce.number().min(0, "Pendapatan tidak boleh negatif.").optional(), // Added
  created_at: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type AdCampaignPerformanceFormValues = z.infer<typeof formSchema>;

interface AdCampaignPerformanceFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    click_through_rate?: number | null;
    conversion_rate?: number | null;
    impressions?: number | null; // Added
    revenue?: number | null; // Added
    created_at: string;
  };
}

export function AdCampaignPerformanceForm({ onSuccess, initialData }: AdCampaignPerformanceFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AdCampaignPerformanceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      click_through_rate: initialData?.click_through_rate ?? undefined,
      conversion_rate: initialData?.conversion_rate ?? undefined,
      impressions: initialData?.impressions ?? undefined, // Added
      revenue: initialData?.revenue ?? undefined, // Added
      created_at: initialData?.created_at ? new Date(initialData.created_at) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        click_through_rate: initialData.click_through_rate ?? undefined,
        conversion_rate: initialData.conversion_rate ?? undefined,
        impressions: initialData.impressions ?? undefined, // Added
        revenue: initialData.revenue ?? undefined, // Added
        created_at: new Date(initialData.created_at),
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: AdCampaignPerformanceFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik performa kampanye iklan.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { click_through_rate, conversion_rate, impressions, revenue, created_at } = values; // Added impressions, revenue

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('ad_campaign_performance_metrics')
          .update({
            click_through_rate: click_through_rate ?? null,
            conversion_rate: conversion_rate ?? null,
            impressions: impressions ?? null, // Added
            revenue: revenue ?? null, // Added
            created_at: created_at.toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('ad_campaign_performance_metrics')
          .insert({
            click_through_rate: click_through_rate ?? null,
            conversion_rate: conversion_rate ?? null,
            impressions: impressions ?? null, // Added
            revenue: revenue ?? null, // Added
            created_at: created_at.toISOString(),
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik performa kampanye iklan berhasil diperbarui!' : 'Metrik performa kampanye iklan berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting ad campaign performance metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik performa kampanye iklan: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik performa kampanye iklan.</div>;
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
          name="click_through_rate"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tingkat Klik (Click-Through Rate) (%)</FormLabel>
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
                Persentase klik terhadap tayangan iklan (0-100%).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="conversion_rate"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tingkat Konversi (Conversion Rate) (%)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 1.2"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Persentase konversi dari klik iklan (0-100%).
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
                  placeholder="e.g., 100000"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah total berapa kali iklan ditampilkan.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="revenue"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Pendapatan (Revenue)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 1500.75"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Total pendapatan yang dihasilkan dari kampanye iklan.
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