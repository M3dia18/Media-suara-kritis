"use client";

import React, { useState, useEffect } from 'react';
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
import { categorySubcategories } from '@/lib/category-data';

interface AdTargetingFieldsProps {
  initialTargetCategories?: string[] | null;
  initialTargetSubcategories?: string[] | null;
}

export function AdTargetingFields({ initialTargetCategories, initialTargetSubcategories }: AdTargetingFieldsProps) {
  const form = useFormContext();
  const [selectedCategoryForSub, setSelectedCategoryForSub] = useState<string | undefined>(
    initialTargetCategories?.[0] || undefined
  );

  // Update selectedCategoryForSub when form's target_categories changes
  useEffect(() => {
    const currentCategories = form.getValues('target_categories');
    if (currentCategories && currentCategories.length > 0) {
      setSelectedCategoryForSub(currentCategories[0]);
    } else {
      setSelectedCategoryForSub(undefined);
    }
  }, [form.watch('target_categories')]); // Watch for changes in target_categories

  return (
    <>
      <h3 className="text-lg font-bold text-gray-900 mt-6 mb-2">Penargetan Konten (Opsional)</h3>
      <FormDescription className="mb-4">
        Pilih kategori dan subkategori di mana iklan ini akan ditampilkan. Jika tidak ada yang dipilih, iklan akan ditampilkan secara umum (tergantung tipe iklan).
      </FormDescription>

      <FormField
        control={form.control}
        name="target_categories"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="font-bold">Target Kategori Utama</FormLabel>
            <Select
              onValueChange={(value) => {
                const newCategories = value ? [value] : [];
                field.onChange(newCategories);
                setSelectedCategoryForSub(value || undefined);
                form.setValue('target_subcategories', []); // Reset subcategories when main category changes
              }}
              value={field.value?.[0] || ''}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori utama" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {Object.keys(categorySubcategories).map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="target_subcategories"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="font-bold">Target Sub Kategori (Opsional)</FormLabel>
            <Select
              onValueChange={(value) => {
                const newSubcategories = value ? [value] : [];
                field.onChange(newSubcategories);
              }}
              value={field.value?.[0] || ''}
              disabled={!selectedCategoryForSub}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih sub kategori" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {selectedCategoryForSub && categorySubcategories[selectedCategoryForSub]?.length > 0 ? (
                  categorySubcategories[selectedCategoryForSub].map((sub) => (
                    <SelectItem key={sub.slug} value={sub.slug}>
                      {sub.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem key="no-sub-available" value="no-sub-available" disabled>
                    Tidak ada sub kategori
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}