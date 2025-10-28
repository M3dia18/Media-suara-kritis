"use client";

import React from 'react';
import { useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Video } from 'lucide-react';

interface AdDetailsFieldsProps {
  // No additional props needed as it uses form context
}

export function AdDetailsFields({}: AdDetailsFieldsProps) {
  const form = useFormContext();

  return (
    <>
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="font-bold">Judul Iklan</FormLabel>
            <FormControl>
              <Input placeholder="Masukkan judul iklan" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Deskripsi Iklan (Opsional)</FormLabel>
            <FormControl>
              <Textarea placeholder="Masukkan deskripsi singkat iklan" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="video_short_url"
        render={({ field }) => (
          <FormItem>
            <FormLabel>URL Video Pendek (Opsional)</FormLabel>
            <FormControl>
              <div className="relative">
                <Input placeholder="e.g., https://youtube.com/shorts/abcde" {...field} />
                <Video className="h-5 w-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </FormControl>
            <FormDescription>
              URL ke video pendek (misalnya YouTube Shorts, TikTok).
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="target_url"
        render={({ field }) => (
          <FormItem>
            <FormLabel>URL Target (Opsional)</FormLabel>
            <FormControl>
              <Input placeholder="e.g., https://example.com/promo" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}