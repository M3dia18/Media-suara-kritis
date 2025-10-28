"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import Image from 'next/image';
import Link from 'next/link';

const formSchema = z.object({
  email: z.string().email("Alamat email tidak valid."),
});

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/update-password`, // Redirect to a page where user can set new password
      });

      if (error) {
        throw error;
      }

      toast.success('Tautan reset kata sandi telah dikirim ke email Anda. Silakan cek kotak masuk Anda.');
      form.reset();
    } catch (err: any) {
      console.error('Error requesting password reset:', err.message);
      toast.error(`Gagal mengirim tautan reset: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md text-center">
          <div className="flex justify-center mb-4">
            <div className="relative w-[120px] h-[120px]"> {/* Wrapper div for Image */}
              <Image
                src="/mpc-login-illustration.svg" // Reusing existing illustration
                alt="Forgot Password Illustration"
                fill
                className="object-contain"
                sizes="120px"
              />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Lupa Kata Sandi?</h1>
          <p className="text-gray-700 mb-6">
            Masukkan alamat email Anda di bawah ini dan kami akan mengirimkan tautan untuk mengatur ulang kata sandi Anda.
          </p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 text-left block">Alamat Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="Masukkan alamat email Anda" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Mengirim...' : 'Kirim Tautan Reset'}
              </Button>
            </form>
          </Form>
          <div className="mt-6 text-center text-sm text-gray-600">
            <Link href="/login" className="text-blue-700 hover:underline font-semibold">
              Kembali ke Login
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}