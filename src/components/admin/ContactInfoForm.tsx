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
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ContactInfoItem } from '@/hooks/use-contact-info';
import { Image as ImageIcon, XCircle } from 'lucide-react';
import Image from 'next/image';
import { useImageUpload } from '@/hooks/use-image-upload';

const formSchema = z.object({
  type: z.enum(['address', 'email', 'phone', 'social', 'section', 'fax', 'whatsapp', 'maps'], {
    required_error: 'Tipe kontak wajib diisi.',
  }),
  label: z.string().min(1, { message: 'Label wajib diisi.' }).max(255, { message: 'Label tidak boleh lebih dari 255 karakter.' }),
  value: z.string().min(1, { message: 'Nilai wajib diisi.' }),
  order_index: z.coerce.number().int().min(0, { message: 'Urutan harus angka positif.' }).optional(),
  is_active: z.boolean().default(true),
  image_url: z.string().optional().or(z.literal('')),
}).superRefine((data, ctx) => {
  if (data.type === 'maps' && data.value && !z.string().url().safeParse(data.value).success) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Untuk tipe Maps, nilai harus berupa URL yang valid.',
      path: ['value'],
    });
  }
});

type ContactInfoFormInput = z.input<typeof formSchema>;
type ContactInfoFormOutput = z.output<typeof formSchema>;

interface ContactInfoFormProps {
  onSuccess: () => void;
  initialData?: ContactInfoItem;
}

const predefinedLabelsMap: Record<Exclude<ContactInfoItem['type'], 'social' | 'section' | 'maps'>, { value: string; label: string }[]> = {
  phone: [{ value: 'Telepon', label: 'Telepon' }],
  whatsapp: [{ value: 'Whatsapp', label: 'Whatsapp' }],
  email: [{ value: 'Email', label: 'Email' }],
  address: [{ value: 'Alamat', label: 'Alamat' }],
  fax: [{ value: 'Fax', label: 'Fax' }],
};

const commonTypes: Exclude<ContactInfoItem['type'], 'social' | 'section' | 'maps'>[] = ['phone', 'whatsapp', 'email', 'address', 'fax'];

export function ContactInfoForm({ onSuccess, initialData }: ContactInfoFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    imageUrl,
    uploading,
    handleImageUpload,
    handleRemoveImage,
    setImageUrl,
  } = useImageUpload({
    bucketName: 'contact-barcodes',
    initialImageUrl: initialData?.image_url,
    currentUser: user, // Pass the current user
    isAdmin: isAdmin, // Pass the admin status
  });

  const defaultValues: ContactInfoFormInput = {
    type: initialData?.type || 'section',
    label: initialData?.label || '',
    value: initialData?.value || '',
    order_index: initialData?.order_index ?? 0,
    is_active: initialData?.is_active ?? true,
    image_url: initialData?.image_url || '',
  };

  const form = useForm<ContactInfoFormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const selectedType = form.watch('type');

  useEffect(() => {
    if (initialData) {
      form.reset({
        type: initialData.type,
        label: initialData.label,
        value: initialData.value,
        order_index: initialData.order_index,
        is_active: initialData.is_active,
        image_url: initialData.image_url || '',
      });
      setImageUrl(initialData.image_url);
    }
  }, [initialData, form, setImageUrl]);

  useEffect(() => {
    if (commonTypes.includes(selectedType as Exclude<ContactInfoItem['type'], 'social' | 'section' | 'maps'>) && !form.getValues('label')) {
      const defaultLabel = predefinedLabelsMap[selectedType as Exclude<ContactInfoItem['type'], 'social' | 'section' | 'maps'>]?.[0]?.value;
      if (defaultLabel) {
        form.setValue('label', defaultLabel, { shouldValidate: true });
      }
    }
  }, [selectedType, form]);

  useEffect(() => {
    form.setValue('image_url', imageUrl || '');
  }, [imageUrl, form]);


  const onSubmit = async (values: ContactInfoFormInput) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola informasi kontak.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { type, label, value, order_index, is_active, image_url } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('contact_info')
          .update({
            type,
            label,
            value,
            order_index,
            is_active: is_active ?? true,
            image_url: image_url || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('contact_info')
          .insert({
            type,
            label,
            value,
            order_index,
            is_active: is_active ?? true,
            image_url: image_url || null,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Informasi kontak berhasil diperbarui!' : 'Informasi kontak berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting contact info:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} informasi kontak: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola informasi kontak.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tipe Kontak</FormLabel>
              <Select onValueChange={(value) => {
                field.onChange(value);
                if (commonTypes.includes(value as Exclude<ContactInfoItem['type'], 'social' | 'section' | 'maps'>)) {
                  form.setValue('label', '', { shouldValidate: true });
                }
                if (value !== 'maps') {
                  setImageUrl(null);
                  form.setValue('image_url', '');
                }
              }} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tipe kontak" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="section">Bagian Teks Umum</SelectItem>
                  <SelectItem value="address">Alamat</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Telepon</SelectItem>
                  <SelectItem value="whatsapp">Whatsapp</SelectItem>
                  <SelectItem value="fax">Fax</SelectItem>
                  <SelectItem value="social">Media Sosial</SelectItem>
                  <SelectItem value="maps">Maps (Barcode)</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Pilih tipe informasi kontak (misal: Alamat, Email, Media Sosial, Maps).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="label"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Label</FormLabel>
              <FormControl>
                {commonTypes.includes(selectedType as Exclude<ContactInfoItem['type'], 'social' | 'section' | 'maps'>) ? (
                  <Select onValueChange={field.onChange} value={field.value || ''}>
                    <SelectTrigger>
                      <SelectValue placeholder={`Pilih label untuk ${selectedType}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {predefinedLabelsMap[selectedType as Exclude<ContactInfoItem['type'], 'social' | 'section' | 'maps'>]?.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input placeholder="Contoh: Redaksi, Facebook, Telepon Kantor" {...field} />
                )}
              </FormControl>
              <FormDescription>
                Label yang akan ditampilkan (misal: Redaksi, Facebook, (021) 123-4567).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="value"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Nilai</FormLabel>
              <FormControl>
                {form.watch('type') === 'section' ? (
                  <Textarea placeholder="Masukkan teks atau deskripsi untuk bagian ini" {...field} rows={5} />
                ) : (
                  <Input placeholder="Contoh: info.mediasuara@gmail.com, https://facebook.com/suarakritisnews" {...field} />
                )}
              </FormControl>
              <FormDescription>
                Nilai sebenarnya dari informasi kontak (misal: alamat email, URL media sosial, nomor telepon).
                {form.watch('type') === 'maps' && " Untuk Maps, ini adalah URL ke lokasi peta (misal: Google Maps)."}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {selectedType === 'maps' && (
          <FormField
            control={form.control}
            name="image_url"
            render={({ field }) => (
            <FormItem>
              <FormLabel>Gambar Barcode (Opsional)</FormLabel>
              <FormControl>
                <div>
                  {imageUrl ? (
                    <div className="relative w-full h-48 mb-4 rounded-md overflow-hidden">
                      <Image
                        src={imageUrl}
                        alt="Pratinjau Barcode"
                        fill
                        className="rounded-md object-contain"
                        sizes="100vw"
                        unoptimized={true}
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
                      <label htmlFor="barcode-file-upload" className="flex flex-col items-center justify-center text-gray-500 cursor-pointer">
                        {uploading ? (
                          <span>Mengunggah...</span>
                        ) : (
                          <>
                            <ImageIcon className="h-8 w-8 mb-2" />
                            <span>Pilih gambar barcode</span>
                          </>
                        )}
                        <Input
                          id="barcode-file-upload"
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
              <FormDescription>
                Unggah gambar barcode atau QR code untuk lokasi peta.
              </FormDescription>
              <FormMessage />
            </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="order_index"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Urutan Tampilan (Opsional)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="0"
                  {...field}
                  onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                />
              </FormControl>
              <FormDescription>
                Angka yang lebih kecil akan ditampilkan lebih dulu. Default 0.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="is_active"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Aktif</FormLabel>
                <FormDescription>
                  Tentukan apakah informasi kontak ini akan ditampilkan di situs.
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
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting || uploading}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Kontak' : 'Tambah Kontak')}
        </Button>
      </form>
    </Form>
  );
}