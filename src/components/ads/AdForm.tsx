"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';

// Import modular components
import { AdTypeField } from './AdTypeField';
import { AdDetailsFields } from './AdDetailsFields';
import { AdImageUploadField } from './AdImageUploadField';
import { AdTargetingFields } from './AdTargetingFields';
import { AdSchedulingFields } from './AdSchedulingFields';
import { AdStatusField } from './AdStatusField';

const formSchema = z.object({
  title: z.string().min(5, {
    message: 'Judul iklan harus memiliki setidaknya 5 karakter.',
  }).max(255, {
    message: 'Judul iklan tidak boleh lebih dari 255 karakter.',
  }),
  description: z.string().optional(),
  image_url: z.string().optional().or(z.literal('')),
  target_url: z.string().url({
    message: 'URL target harus berupa URL yang valid.',
  }).optional().or(z.literal('')),
  start_date: z.date().optional(),
  end_date: z.date().optional(),
  ad_time: z.string().optional(),
  video_short_url: z.string().url({
    message: 'URL video pendek harus berupa URL yang valid.',
  }).optional().or(z.literal('')),
  is_active: z.boolean(),
  type: z.enum(['banner', 'sponsored_marquee', 'top_banner', 'video_ad', 'sticky_footer_ad'], {
    required_error: 'Tipe iklan wajib diisi.',
  }),
  target_categories: z.array(z.string()).optional(),
  target_subcategories: z.array(z.string()).optional(),
});

type AdFormValues = z.infer<typeof formSchema>;

interface AdFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    title: string;
    description?: string | null;
    image_url?: string | null;
    target_url?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    ad_time?: string | null;
    video_short_url?: string | null;
    is_active?: boolean;
    type?: 'banner' | 'sponsored_marquee' | 'top_banner' | 'video_ad' | 'sticky_footer_ad';
    target_categories?: string[] | null;
    target_subcategories?: string[] | null;
  };
}

export function AdForm({ onSuccess, initialData }: AdFormProps) {
  const { user, loading: authLoading } = useAuth();

  const defaultValues: AdFormValues = {
    title: initialData?.title || '',
    description: initialData?.description || undefined,
    image_url: initialData?.image_url || undefined,
    target_url: initialData?.target_url || undefined,
    start_date: initialData?.start_date ? new Date(initialData.start_date) : undefined,
    end_date: initialData?.end_date ? new Date(initialData.end_date) : undefined,
    ad_time: initialData?.ad_time || undefined,
    video_short_url: initialData?.video_short_url || undefined,
    is_active: initialData?.is_active ?? true,
    type: initialData?.type || 'banner',
    target_categories: initialData?.target_categories || [],
    target_subcategories: initialData?.target_subcategories || [],
  };

  const form = useForm<AdFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const onSubmit = async (values: AdFormValues) => {
    if (!user) {
      toast.error('Anda harus login untuk mendaftarkan iklan.');
      return;
    }

    try {
      const {
        title, description, image_url, target_url, start_date, end_date,
        ad_time, video_short_url, is_active, type, target_categories, target_subcategories
      } = values;
      
      const formattedStartDate = start_date ? format(start_date, 'yyyy-MM-dd') : null;
      const formattedEndDate = end_date ? format(end_date, 'yyyy-MM-dd') : null;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('advertisements')
          .update({
            title,
            description,
            image_url: image_url || null,
            target_url: target_url || null,
            start_date: formattedStartDate,
            end_date: formattedEndDate,
            ad_time: ad_time || null,
            video_short_url: video_short_url || null,
            is_active,
            type,
            target_categories: target_categories && target_categories.length > 0 ? target_categories : null,
            target_subcategories: target_subcategories && target_subcategories.length > 0 ? target_subcategories : null,
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('advertisements')
          .insert({
            user_id: user.id,
            title,
            description,
            image_url: image_url || null,
            target_url: target_url || null,
            start_date: formattedStartDate,
            end_date: formattedEndDate,
            ad_time: ad_time || null,
            video_short_url: video_short_url || null,
            is_active,
            type,
            target_categories: target_categories && target_categories.length > 0 ? target_categories : null,
            target_subcategories: target_subcategories && target_subcategories.length > 0 ? target_subcategories : null,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Iklan berhasil diperbarui!' : 'Iklan berhasil didaftarkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting ad:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} iklan: ${err.message}`);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user) return <div className="text-center py-8 text-red-500">Anda harus login untuk mengelola iklan.</div>;

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <AdTypeField />
        <AdDetailsFields />
        <AdImageUploadField initialImageUrl={initialData?.image_url} />
        <AdTargetingFields
          initialTargetCategories={initialData?.target_categories}
          initialTargetSubcategories={initialData?.target_subcategories}
        />
        <AdSchedulingFields />
        <AdStatusField />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800">
          {initialData?.id ? 'Perbarui Iklan' : 'Daftarkan Iklan'}
        </Button>
      </form>
    </FormProvider>
  );
}