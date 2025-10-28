"use client";

import React from 'react';
import { useFormContext } from 'react-hook-form';
import {
  FormControl,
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

interface CategorySubcategorySelectProps {
  selectedCategory: string | undefined;
  setSelectedCategory: (category: string | undefined) => void;
}

export function CategorySubcategorySelect({
  selectedCategory,
  setSelectedCategory,
}: CategorySubcategorySelectProps) {
  const form = useFormContext(); // Get form context from parent

  const mainCategories = Object.keys(categorySubcategories);
  const subCategories = selectedCategory ? categorySubcategories[selectedCategory] : [];

  return (
    <>
      <FormField
        control={form.control}
        name="category_slug"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="font-bold">Kategori Utama</FormLabel>
            <Select onValueChange={(value) => {
              field.onChange(value);
              setSelectedCategory(value);
            }} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori utama" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {mainCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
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
        name="subcategory_slug"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="font-bold">Sub Kategori (Opsional)</FormLabel>
            <Select onValueChange={field.onChange} value={field.value || ''} disabled={!selectedCategory}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih sub kategori" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {subCategories.length > 0 ? (
                  subCategories.map((sub) => (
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