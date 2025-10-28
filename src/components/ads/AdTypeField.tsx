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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AdItem } from '@/hooks/use-ads'; // Import AdItem type

interface AdTypeFieldProps {
  // No additional props needed as it uses form context
}

export function AdTypeField({}: AdTypeFieldProps) {
  const form = useFormContext();

  return (
    <FormField
      control={form.control}
      name="type"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="font-bold">Tipe Iklan</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Pilih tipe iklan" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value="banner">Banner</SelectItem>
              <SelectItem value="sponsored_marquee">Sponsored Marquee</SelectItem>
              <SelectItem value="top_banner">Top Banner</SelectItem>
              <SelectItem value="video_ad">Video Ad</SelectItem>
              <SelectItem value="sticky_footer_ad">Sticky Footer Ad</SelectItem>
            </SelectContent>
          </Select>
          <FormDescription>
            Pilih tipe iklan untuk menentukan penempatannya di situs.
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}