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
import { SocialMediaMetricItem } from '@/hooks/use-social-media-metrics';

const formSchema = z.object({
  metric_date: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
  platform: z.string().min(1, "Platform wajib diisi."),
  likes_count: z.coerce.number().int().min(0, "Jumlah suka tidak boleh negatif.").optional(),
  comments_count: z.coerce.number().int().min(0, "Jumlah komentar tidak boleh negatif.").optional(),
  shares_count: z.coerce.number().int().min(0, "Jumlah bagikan tidak boleh negatif.").optional(),
  clicks_count: z.coerce.number().int().min(0, "Jumlah klik tidak boleh negatif.").optional(),
  follower_count: z.coerce.number().int().min(0, "Jumlah pengikut tidak boleh negatif.").optional(),
  sentiment_score: z.coerce.number().min(-100, "Skor sentimen minimal -100.").max(100, "Skor sentimen maksimal 100.").optional(),
  positive_mentions: z.coerce.number().int().min(0, "Jumlah sebutan positif tidak boleh negatif.").optional(),
  negative_mentions: z.coerce.number().int().min(0, "Jumlah sebutan negatif tidak boleh negatif.").optional(),
  neutral_mentions: z.coerce.number().int().min(0, "Jumlah sebutan netral tidak boleh negatif.").optional(),
});

type SocialMediaMetricsFormValues = z.infer<typeof formSchema>;

interface SocialMediaMetricsFormProps {
  onSuccess: () => void;
  initialData?: SocialMediaMetricItem;
}

export function SocialMediaMetricsForm({ onSuccess, initialData }: SocialMediaMetricsFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SocialMediaMetricsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      metric_date: initialData?.metric_date ? new Date(initialData.metric_date) : new Date(),
      platform: initialData?.platform || '',
      likes_count: initialData?.likes_count ?? undefined,
      comments_count: initialData?.comments_count ?? undefined,
      shares_count: initialData?.shares_count ?? undefined,
      clicks_count: initialData?.clicks_count ?? undefined,
      follower_count: initialData?.follower_count ?? undefined,
      sentiment_score: initialData?.sentiment_score ?? undefined,
      positive_mentions: initialData?.positive_mentions ?? undefined,
      negative_mentions: initialData?.negative_mentions ?? undefined,
      neutral_mentions: initialData?.neutral_mentions ?? undefined,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        metric_date: new Date(initialData.metric_date),
        platform: initialData.platform,
        likes_count: initialData.likes_count ?? undefined,
        comments_count: initialData.comments_count ?? undefined,
        shares_count: initialData.shares_count ?? undefined,
        clicks_count: initialData.clicks_count ?? undefined,
        follower_count: initialData.follower_count ?? undefined,
        sentiment_score: initialData.sentiment_score ?? undefined,
        positive_mentions: initialData.positive_mentions ?? undefined,
        negative_mentions: initialData.negative_mentions ?? undefined,
        neutral_mentions: initialData.neutral_mentions ?? undefined,
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: SocialMediaMetricsFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik media sosial.');
      return;
    }
    setIsSubmitting(true);
    try {
      const {
        metric_date, platform, likes_count, comments_count, shares_count,
        clicks_count, follower_count, sentiment_score, positive_mentions,
        negative_mentions, neutral_mentions
      } = values;

      const formattedMetricDate = format(metric_date, 'yyyy-MM-dd');

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('social_media_metrics')
          .update({
            metric_date: formattedMetricDate,
            platform,
            likes_count: likes_count ?? null,
            comments_count: comments_count ?? null,
            shares_count: shares_count ?? null,
            clicks_count: clicks_count ?? null,
            follower_count: follower_count ?? null,
            sentiment_score: sentiment_score ?? null,
            positive_mentions: positive_mentions ?? null,
            negative_mentions: negative_mentions ?? null,
            neutral_mentions: neutral_mentions ?? null,
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('social_media_metrics')
          .insert({
            metric_date: formattedMetricDate,
            platform,
            likes_count: likes_count ?? null,
            comments_count: comments_count ?? null,
            shares_count: shares_count ?? null,
            clicks_count: clicks_count ?? null,
            follower_count: follower_count ?? null,
            sentiment_score: sentiment_score ?? null,
            positive_mentions: positive_mentions ?? null,
            negative_mentions: negative_mentions ?? null,
            neutral_mentions: neutral_mentions ?? null,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik media sosial berhasil diperbarui!' : 'Metrik media sosial berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting social media metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik media sosial: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik media sosial.</div>;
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
          name="platform"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Platform Media Sosial</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih platform" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Facebook">Facebook</SelectItem>
                  <SelectItem value="Instagram">Instagram</SelectItem>
                  <SelectItem value="X">X (Twitter)</SelectItem>
                  <SelectItem value="YouTube">YouTube</SelectItem>
                  <SelectItem value="TikTok">TikTok</SelectItem>
                  <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                  <SelectItem value="Other">Lainnya</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Platform media sosial yang diukur.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="likes_count"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Suka</FormLabel>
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
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="comments_count"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Komentar</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 250"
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
        <FormField
          control={form.control}
          name="shares_count"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Bagikan</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 100"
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
        <FormField
          control={form.control}
          name="clicks_count"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Klik</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 500"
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
        <FormField
          control={form.control}
          name="follower_count"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Pengikut</FormLabel>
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
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="sentiment_score"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Skor Sentimen (-100 hingga 100)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 75.50"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Skor sentimen agregat untuk platform ini pada tanggal tersebut.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="positive_mentions"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Sebutan Positif</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 50"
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
        <FormField
          control={form.control}
          name="negative_mentions"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Sebutan Negatif</FormLabel>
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
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="neutral_mentions"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Sebutan Netral</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 10"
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
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Metrik' : 'Tambah Metrik')}
        </Button>
      </form>
    </Form>
  );
}