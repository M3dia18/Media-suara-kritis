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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const formSchema = z.object({
  source_name: z.string().min(1, "Nama sumber wajib diisi."),
  visits_count: z.coerce.number().int().min(0, "Jumlah kunjungan tidak boleh negatif.").optional(),
  metric_date: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type TrafficSourceFormValues = z.infer<typeof formSchema>;

interface TrafficSourceFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    source_name: string;
    visits_count?: number | null;
    metric_date: string;
  };
}

export function TrafficSourceForm({ onSuccess, initialData }: TrafficSourceFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<TrafficSourceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      source_name: initialData?.source_name || '',
      visits_count: initialData?.visits_count ?? undefined,
      metric_date: initialData?.metric_date ? new Date(initialData.metric_date) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        source_name: initialData.source_name,
        visits_count: initialData.visits_count ?? undefined,
        metric_date: new Date(initialData.metric_date),
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: TrafficSourceFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik sumber lalu lintas.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { source_name, visits_count, metric_date } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('traffic_sources')
          .update({
            source_name,
            visits_count: visits_count ?? null,
            metric_date: format(metric_date, 'yyyy-MM-dd'),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('traffic_sources')
          .insert({
            source_name,
            visits_count: visits_count ?? null,
            metric_date: format(metric_date, 'yyyy-MM-dd'),
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik sumber lalu lintas berhasil diperbarui!' : 'Metrik sumber lalu lintas berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting traffic source metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik sumber lalu lintas: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik sumber lalu lintas.</div>;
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
          name="source_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Nama Sumber Lalu Lintas</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih sumber lalu lintas" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Organic Search">Pencarian Organik</SelectItem>
                  <SelectItem value="Social Media">Media Sosial</SelectItem>
                  <SelectItem value="Direct">Langsung</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Email">Email</SelectItem>
                  <SelectItem value="Paid Search">Pencarian Berbayar</SelectItem>
                  <SelectItem value="Other">Lainnya</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Nama sumber lalu lintas (misal: Pencarian Organik, Media Sosial).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="visits_count"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Kunjungan</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 1500"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah kunjungan dari sumber ini.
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