"use client";

import React, { useState, useEffect, useCallback } from 'react';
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
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi."),
  address: z.string().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Alamat email tidak valid."),
  website: z.string().url("URL website tidak valid.").optional().or(z.literal('')),
  question_suggestion: z.string().min(10, "Pertanyaan/saran minimal 10 karakter."),
  captcha: z.string().min(1, "CAPTCHA wajib diisi."),
});

type AdInquiryFormValues = z.infer<typeof formSchema>;

interface AdInquiryFormProps {
  onSuccess?: () => void;
}

export function AdInquiryForm({ onSuccess }: AdInquiryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaValue, setCaptchaValue] = useState('');

  const generateCaptcha = useCallback(() => {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaValue(result);
  }, []);

  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  const form = useForm<AdInquiryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      address: '',
      company: '',
      phone: '',
      email: '',
      website: '',
      question_suggestion: '',
      captcha: '',
    },
  });

  const onSubmit = async (values: AdInquiryFormValues) => {
    setIsSubmitting(true);
    try {
      if (values.captcha !== captchaValue) {
        form.setError('captcha', { message: 'CAPTCHA tidak cocok.' });
        toast.error('CAPTCHA tidak cocok. Silakan coba lagi.');
        generateCaptcha();
        setIsSubmitting(false);
        return;
      }

      const { error } = await supabase
        .from('ad_inquiries')
        .insert({
          name: values.name,
          address: values.address || null,
          company: values.company || null,
          phone: values.phone || null,
          email: values.email,
          website: values.website || null,
          question_suggestion: values.question_suggestion,
        });

      if (error) throw error;

      toast.success('Pertanyaan Anda berhasil dikirim!');
      form.reset();
      generateCaptcha();
      onSuccess?.();
    } catch (err: any) {
      console.error('Error submitting ad inquiry:', err.message);
      toast.error(`Gagal mengirim pertanyaan: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Data Diri</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nama</FormLabel>
                <FormControl>
                  <Input placeholder="Nama" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Alamat (Opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="Alamat" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Perusahaan (Opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="Perusahaan" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telepon (Opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="Telepon" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="Email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="website"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Website (Opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="Website" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-4 mt-8">Isi Surat</h3>
        <FormField
          control={form.control}
          name="question_suggestion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pertanyaan / Saran</FormLabel>
              <FormControl>
                <Textarea placeholder="Pertanyaan / Saran" rows={8} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* CAPTCHA Field */}
        <FormField
          control={form.control}
          name="captcha"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Verifikasi CAPTCHA</FormLabel>
              <FormControl>
                <div className="flex items-center space-x-2">
                  <div className="flex-shrink-0 w-32 h-10 bg-gray-200 rounded-md flex items-center justify-center text-lg font-bold tracking-widest text-gray-700 select-none">
                    {captchaValue}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={generateCaptcha}
                    className="flex-shrink-0"
                  >
                    <RefreshCcw className="h-4 w-4" />
                  </Button>
                  <Input
                    placeholder="Masukkan CAPTCHA"
                    className="flex-grow"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 rounded-md" disabled={isSubmitting}>
          {isSubmitting ? 'Mengirim...' : 'Kirim Pertanyaan'}
        </Button>
      </form>
    </Form>
  );
}