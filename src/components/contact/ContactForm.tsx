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
  email: z.string().email("Alamat email tidak valid."),
  subject: z.string().optional(),
  message: z.string().min(10, "Pesan minimal 10 karakter."),
  captcha: z.string().min(1, "CAPTCHA wajib diisi."),
});

type ContactFormValues = z.infer<typeof formSchema>;

interface ContactFormProps {
  onSuccess?: () => void;
}

export function ContactForm({ onSuccess }: ContactFormProps) {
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

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      captcha: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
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
        .from('contact_inquiries')
        .insert({
          name: values.name,
          email: values.email,
          subject: values.subject || null,
          message: values.message,
        });

      if (error) throw error;

      toast.success('Pesan Anda berhasil dikirim!');
      form.reset();
      generateCaptcha();
      onSuccess?.();
    } catch (err: any) {
      console.error('Error submitting contact inquiry:', err.message);
      toast.error(`Gagal mengirim pesan: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Kirim Pesan kepada Kami</h3>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama Anda</FormLabel>
              <FormControl>
                <Input placeholder="Nama Lengkap" {...field} />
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
              <FormLabel>Email Anda</FormLabel>
              <FormControl>
                <Input type="email" placeholder="Alamat Email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subjek (Opsional)</FormLabel>
              <FormControl>
                <Input placeholder="Subjek Pesan" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pesan Anda</FormLabel>
              <FormControl>
                <Textarea placeholder="Tulis pesan Anda di sini..." rows={8} {...field} />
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
          {isSubmitting ? 'Mengirim...' : 'Kirim Pesan'}
        </Button>
      </form>
    </Form>
  );
}