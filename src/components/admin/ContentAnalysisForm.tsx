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
import { CalendarIcon, PlusCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

const categoryVisitSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi."),
  value: z.coerce.number().int().min(0, "Nilai kunjungan tidak boleh negatif."),
});

const formSchema = z.object({
  engagement_rate: z.coerce.number().min(0, "Nilai tidak boleh negatif.").max(100, "Nilai tidak boleh lebih dari 100.").optional(),
  video_views: z.coerce.number().int().min(0, "Nilai tidak boleh negatif.").optional(),
  visits_per_category: z.array(categoryVisitSchema).optional(),
  created_at: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type ContentAnalysisFormValues = z.infer<typeof formSchema>;

interface ContentAnalysisFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    engagement_rate?: number | null;
    video_views?: number | null;
    visits_per_category?: { name: string; value: number }[] | null;
    created_at: string;
  };
}

export function ContentAnalysisForm({ onSuccess, initialData }: ContentAnalysisFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContentAnalysisFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      engagement_rate: initialData?.engagement_rate ?? undefined,
      video_views: initialData?.video_views ?? undefined,
      visits_per_category: initialData?.visits_per_category || [],
      created_at: initialData?.created_at ? new Date(initialData.created_at) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        engagement_rate: initialData.engagement_rate ?? undefined,
        video_views: initialData.video_views ?? undefined,
        visits_per_category: initialData.visits_per_category || [],
        created_at: new Date(initialData.created_at),
      });
    }
  }, [initialData, form]);

  const addCategoryVisit = () => {
    const currentVisits = form.getValues('visits_per_category') || [];
    form.setValue('visits_per_category', [...currentVisits, { name: '', value: 0 }]);
  };

  const removeCategoryVisit = (index: number) => {
    const currentVisits = form.getValues('visits_per_category') || [];
    form.setValue('visits_per_category', currentVisits.filter((_, i) => i !== index));
  };

  const onSubmit = async (values: ContentAnalysisFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik analisis konten.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { engagement_rate, video_views, visits_per_category, created_at } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('content_analysis_metrics')
          .update({
            engagement_rate: engagement_rate ?? null,
            video_views: video_views ?? null,
            visits_per_category: visits_per_category && visits_per_category.length > 0 ? visits_per_category : null,
            created_at: created_at.toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('content_analysis_metrics')
          .insert({
            engagement_rate: engagement_rate ?? null,
            video_views: video_views ?? null,
            visits_per_category: visits_per_category && visits_per_category.length > 0 ? visits_per_category : null,
            created_at: created_at.toISOString(),
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik analisis konten berhasil diperbarui!' : 'Metrik analisis konten berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting content analysis metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik analisis konten: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik analisis konten.</div>;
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
          name="engagement_rate"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tingkat Keterlibatan (Engagement Rate) (%)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 12.5"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Persentase tingkat keterlibatan konten (0-100%).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="video_views"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tayangan Video</FormLabel>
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
                Jumlah total tayangan video.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormItem>
          <FormLabel className="font-bold">Kunjungan per Kategori</FormLabel>
          <FormDescription>
            Tambahkan data kunjungan untuk setiap kategori.
          </FormDescription>
          <div className="space-y-2">
            {form.watch('visits_per_category')?.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <FormField
                  control={form.control}
                  name={`visits_per_category.${index}.name`}
                  render={({ field }) => (
                    <FormItem className="flex-grow">
                      <FormControl>
                        <Input placeholder="Nama Kategori" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`visits_per_category.${index}.value`}
                  render={({ field }) => (
                    <FormItem className="w-24">
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Nilai"
                          {...field}
                          value={field.value === undefined || field.value === null ? '' : String(field.value)}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number(value));
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="button" variant="destructive" size="icon" onClick={() => removeCategoryVisit(index)}>
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={addCategoryVisit} className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Kategori
            </Button>
          </div>
          <FormMessage />
        </FormItem>

        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Metrik' : 'Tambah Metrik')}
        </Button>
      </form>
    </Form>
  );
}