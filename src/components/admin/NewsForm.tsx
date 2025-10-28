"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useForm, FormProvider } from 'react-hook-form'; // Import FormProvider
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Image as ImageIcon, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { useImageUpload } from '@/hooks/use-image-upload'; // Import new hook
import { CategorySubcategorySelect } from '@/components/admin/CategorySubcategorySelect'; // Import new component

const formSchema = z.object({
  title: z.string().min(5, {
    message: 'Judul harus memiliki setidaknya 5 karakter.',
  }).max(255, {
    message: 'Judul tidak boleh lebih dari 255 karakter.',
  }),
  content: z.string().min(20, {
    message: 'Konten harus memiliki setidaknya 20 karakter.',
  }),
  photo_title: z.string().optional(),
  news_date: z.date().optional(),
  news_time: z.string().optional(),
  category_slug: z.string().min(1, {
    message: 'Kategori wajib diisi.',
  }),
  subcategory_slug: z.string().optional(),
  image_url: z.string().optional(),
  is_featured: z.boolean().optional(),
  tags: z.string().optional(),
});

interface NewsFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    title: string;
    content: string;
    photo_title?: string | null;
    news_date?: string | null;
    news_time?: string | null;
    category_slug?: string | null;
    subcategory_slug?: string | null;
    image_url?: string | null;
    is_featured?: boolean | null;
    tags?: string[] | null;
  };
}

export function NewsForm({ onSuccess, initialData }: NewsFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(initialData?.category_slug || undefined);

  const {
    imageUrl,
    uploading,
    handleImageUpload,
    handleRemoveImage,
    setImageUrl,
  } = useImageUpload({
    bucketName: 'news-images',
    initialImageUrl: initialData?.image_url,
    currentUser: user, // Pass the current user
    isAdmin: isAdmin, // Pass the admin status
  });

  const defaultValues: z.infer<typeof formSchema> = {
    title: initialData?.title || '',
    content: initialData?.content || '',
    photo_title: initialData?.photo_title || '',
    news_date: initialData?.news_date ? new Date(initialData.news_date) : undefined,
    news_time: initialData?.news_time || '',
    category_slug: initialData?.category_slug || '',
    subcategory_slug: initialData?.subcategory_slug || '',
    image_url: initialData?.image_url || '',
    is_featured: initialData?.is_featured ?? false,
    tags: initialData?.tags?.join(', ') || '',
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  useEffect(() => {
    if (initialData?.category_slug) {
      setSelectedCategory(initialData.category_slug);
    }
    if (initialData?.image_url) {
      setImageUrl(initialData.image_url);
      form.setValue('image_url', initialData.image_url);
    }
    if (initialData?.tags) {
      form.setValue('tags', initialData.tags.join(', '));
    }
  }, [initialData?.category_slug, initialData?.image_url, initialData?.tags, form, setImageUrl]);

  useEffect(() => {
    if (form.getValues('category_slug') !== selectedCategory) {
      form.setValue('subcategory_slug', '');
    }
  }, [selectedCategory, form]);

  // Update form's image_url value when imageUrl from hook changes
  useEffect(() => {
    form.setValue('image_url', imageUrl || '');
  }, [imageUrl, form]);


  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      toast.error('Anda harus login untuk membuat atau memperbarui berita.');
      return;
    }

    try {
      const { title, content, photo_title, news_date, news_time, category_slug, subcategory_slug, image_url, is_featured, tags } = values;
      const formattedDate = news_date ? format(news_date, 'yyyy-MM-dd') : null;
      const tagsArray = tags ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [];

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('news')
          .update({
            title,
            content,
            photo_title,
            news_date: formattedDate,
            news_time,
            category_slug,
            subcategory_slug: subcategory_slug || null,
            image_url: image_url || null,
            is_featured: is_featured ?? false,
            tags: tagsArray,
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('news')
          .insert({
            title,
            content,
            author_id: user.id,
            photo_title,
            news_date: formattedDate,
            news_time,
            category_slug,
            subcategory_slug: subcategory_slug || null,
            image_url: image_url || null,
            is_featured: is_featured ?? false,
            tags: tagsArray,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Berita berhasil diperbarui!' : 'Berita berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting news:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} berita: ${err.message}`);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user) return <div className="text-center py-8 text-red-500">Anda harus login untuk mengelola berita.</div>;

  return (
    <FormProvider {...form}> {/* Wrap with FormProvider */}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Judul Berita</FormLabel>
              <FormControl>
                <Input placeholder="Masukkan judul berita" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="photo_title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Judul Foto</FormLabel>
              <FormControl>
                <Input placeholder="Masukkan judul foto (opsional)" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormItem> {/* Image Upload Section */}
          <FormLabel>Gambar Berita</FormLabel>
          <FormControl>
            <div>
              {imageUrl ? (
                <div className="relative w-full h-48 mb-4 rounded-md overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt="Pratinjau Gambar"
                    fill
                    className="rounded-md object-cover"
                    sizes="100vw"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 rounded-full"
                    onClick={handleRemoveImage}
                    disabled={uploading}
                  >
                    <XCircle className="h-5 w-5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:border-blue-500 transition-colors">
                  <label htmlFor="file-upload" className="flex flex-col items-center justify-center text-gray-500 cursor-pointer">
                    {uploading ? (
                      <span>Mengunggah...</span>
                    ) : (
                      <>
                        <ImageIcon className="h-8 w-8 mb-2" />
                        <span>Pilih gambar</span>
                      </>
                    )}
                    <Input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                    />
                  </label>
                </div>
              )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
        <FormField
          control={form.control}
          name="news_date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Tanggal</FormLabel>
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
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="news_time"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Waktu</FormLabel>
              <FormControl>
                <Input type="time" placeholder="HH:MM" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <CategorySubcategorySelect
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tag (Opsional)</FormLabel>
              <FormControl>
                <Input placeholder="Pisahkan dengan koma, contoh: politik, ekonomi, olahraga" {...field} />
              </FormControl>
              <FormDescription>
                Masukkan tag yang relevan untuk berita ini, dipisahkan dengan koma.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Konten Berita</FormLabel>
              <FormControl>
                <RichTextEditor
                  value={field.value}
                  onChange={field.onChange}
                  currentUser={user} // Pass the current user
                  isAdmin={isAdmin} // Pass the admin status
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="is_featured"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Berita Unggulan</FormLabel>
                <FormDescription>
                  Tandai berita ini sebagai unggulan untuk ditampilkan di bagian carousel utama.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={uploading}>
          {initialData?.id ? 'Perbarui Berita' : 'Tambah Berita'}
        </Button>
      </form>
    </FormProvider>
  );
}