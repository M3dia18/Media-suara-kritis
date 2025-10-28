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
import { KeywordRankingItem } from '@/hooks/use-keyword-rankings';

const formSchema = z.object({
  keyword: z.string().min(1, "Kata kunci wajib diisi."),
  rank: z.coerce.number().int().min(1, "Peringkat harus angka positif.").max(100, "Peringkat tidak boleh lebih dari 100."),
  url: z.string().url("URL tidak valid.").optional().or(z.literal('')),
  search_engine: z.string().min(1, "Mesin pencari wajib diisi."),
  metric_date: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type KeywordRankingFormValues = z.infer<typeof formSchema>;

interface KeywordRankingFormProps {
  onSuccess: () => void;
  initialData?: KeywordRankingItem;
}

export function KeywordRankingForm({ onSuccess, initialData }: KeywordRankingFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<KeywordRankingFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      keyword: initialData?.keyword || '',
      rank: initialData?.rank ?? 1,
      url: initialData?.url || '',
      search_engine: initialData?.search_engine || 'Google',
      metric_date: initialData?.metric_date ? new Date(initialData.metric_date) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        keyword: initialData.keyword,
        rank: initialData.rank,
        url: initialData.url || '',
        search_engine: initialData.search_engine,
        metric_date: new Date(initialData.metric_date),
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: KeywordRankingFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola peringkat kata kunci.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { keyword, rank, url, search_engine, metric_date } = values;
      const formattedMetricDate = format(metric_date, 'yyyy-MM-dd');

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('keyword_rankings')
          .update({
            keyword,
            rank,
            url: url || null,
            search_engine,
            metric_date: formattedMetricDate,
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('keyword_rankings')
          .insert({
            keyword,
            rank,
            url: url || null,
            search_engine,
            metric_date: formattedMetricDate,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Peringkat kata kunci berhasil diperbarui!' : 'Peringkat kata kunci berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting keyword ranking:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} peringkat kata kunci: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola peringkat kata kunci.</div>;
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
          name="keyword"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Kata Kunci</FormLabel>
              <FormControl>
                <Input placeholder="e.g., berita terbaru" {...field} />
              </FormControl>
              <FormDescription>
                Kata kunci yang dipantau.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="rank"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Peringkat</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 1"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Peringkat di hasil pencarian (1-100).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">URL (Opsional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., https://suarakritisnews.com/artikel-terkait" {...field} />
              </FormControl>
              <FormDescription>
                URL artikel yang muncul di hasil pencarian.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="search_engine"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Mesin Pencari</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih mesin pencari" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Google">Google</SelectItem>
                  <SelectItem value="Bing">Bing</SelectItem>
                  <SelectItem value="DuckDuckGo">DuckDuckGo</SelectItem>
                  <SelectItem value="Other">Lainnya</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Mesin pencari yang digunakan untuk memantau peringkat.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Peringkat' : 'Tambah Peringkat')}
        </Button>
      </form>
    </Form>
  );
}