"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const passwordSchema = z.string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .regex(/[A-Z]/, "Kata sandi harus mengandung huruf besar.")
  .regex(/[a-z]/, "Kata sandi harus mengandung huruf kecil.")
  .regex(/[0-9]/, "Kata sandi harus mengandung angka.");

const formSchema = z.object({
  password: passwordSchema,
  confirmPassword: passwordSchema,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Konfirmasi kata sandi tidak cocok.",
  path: ["confirmPassword"],
});

export default function UpdatePasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const [loadingToken, setLoadingToken] = useState(true);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = form.watch('password');

  const passwordStrength = {
    hasUpperCase: /[A-Z]/.test(passwordValue),
    hasLowerCase: /[a-z]/.test(passwordValue),
    hasNumber: /[0-9]/.test(passwordValue),
    isMinLength: passwordValue.length >= 8,
  };

  const getPasswordStrengthLevel = () => {
    let score = 0;
    if (passwordStrength.hasUpperCase) score++;
    if (passwordStrength.hasLowerCase) score++;
    if (passwordStrength.hasNumber) score++;
    if (passwordStrength.isMinLength) score++;

    if (score === 0) return { text: 'Sangat Lemah', color: 'text-red-500' };
    if (score <= 2) return { text: 'Lemah', color: 'text-orange-500' };
    if (score === 3) return { text: 'Sedang', color: 'text-yellow-500' };
    return { text: 'Kuat', color: 'text-green-600' };
  };

  const strengthLevel = getPasswordStrengthLevel();

  useEffect(() => {
    const checkSession = async () => {
      setLoadingToken(true);
      const { data: { session }, error } = await supabase.auth.getSession();
      if (session && session.user) {
        setIsValidToken(true);
      } else {
        console.error('No active session or invalid token:', error?.message);
        toast.error('Tautan reset kata sandi tidak valid atau sudah kedaluwarsa. Silakan coba lagi.');
        router.push('/forgot-password');
      }
      setLoadingToken(false);
    };

    // Supabase automatically handles token exchange for 'recovery' type in URL
    // We just need to check if a session is established.
    if (searchParams.get('type') === 'recovery' && searchParams.get('access_token') && searchParams.get('refresh_token')) {
      checkSession();
    } else {
      setLoadingToken(false);
      setIsValidToken(false);
      // If not a recovery link, redirect to login or home
      // router.push('/login'); // Or handle as appropriate
    }
  }, [router, searchParams]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (error) {
        throw error;
      }

      toast.success('Kata sandi Anda berhasil diperbarui! Anda sekarang dapat login.');
      router.push('/login');
    } catch (err: any) {
      console.error('Error updating password:', err.message);
      toast.error(`Gagal memperbarui kata sandi: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingToken) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
          <p>Memverifikasi tautan...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isValidToken) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
          <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Tautan Tidak Valid</h1>
            <p className="text-gray-700 mb-6">
              Tautan reset kata sandi Anda tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.
            </p>
            <Link href="/forgot-password" passHref>
              <Button className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-md">
                Minta Tautan Baru
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md text-center">
          <div className="flex justify-center mb-4">
            <div className="relative w-[120px] h-[120px]"> {/* Wrapper div for Image */}
              <Image
                src="/mpc-login-illustration.svg" // Reusing existing illustration
                alt="Update Password Illustration"
                fill
                className="object-contain"
                sizes="120px"
              />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Atur Kata Sandi Baru</h1>
          <p className="text-gray-700 mb-6">
            Masukkan kata sandi baru Anda di bawah ini. Pastikan kata sandi Anda kuat dan aman.
          </p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 text-left block">Kata Sandi Baru</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="********"
                          {...field}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-auto w-auto p-1 text-gray-500 hover:text-gray-700"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </FormControl>
                    <div className="text-xs text-gray-600 mt-1">
                      Kekuatan Password: <span className={cn("font-semibold", strengthLevel.color)}>{strengthLevel.text}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                      <span className={cn("flex items-center", passwordStrength.hasUpperCase ? "text-green-600" : "text-gray-500")}>
                        <CheckCircle className={cn("h-3 w-3 mr-1", passwordStrength.hasUpperCase ? "text-green-600" : "text-gray-400")} /> Huruf besar
                      </span>
                      <span className={cn("flex items-center", passwordStrength.hasNumber ? "text-green-600" : "text-gray-500")}>
                        <CheckCircle className={cn("h-3 w-3 mr-1", passwordStrength.hasNumber ? "text-green-600" : "text-gray-400")} /> Mengandung angka
                      </span>
                      <span className={cn("flex items-center", passwordStrength.hasLowerCase ? "text-green-600" : "text-gray-500")}>
                        <CheckCircle className={cn("h-3 w-3 mr-1", passwordStrength.hasLowerCase ? "text-green-600" : "text-gray-400")} /> Huruf kecil
                      </span>
                      <span className={cn("flex items-center", passwordStrength.isMinLength ? "text-green-600" : "text-gray-500")}>
                        <CheckCircle className={cn("h-3 w-3 mr-1", passwordStrength.isMinLength ? "text-green-600" : "text-gray-400")} /> Minimum 8 karakter
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 text-left block">Konfirmasi Kata Sandi Baru</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="********"
                          {...field}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-auto w-auto p-1 text-gray-500 hover:text-gray-700"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </FormControl>
                    {form.formState.errors.confirmPassword?.message && (
                      <p className="text-sm font-medium text-destructive">{form.formState.errors.confirmPassword.message}</p>
                    )}
                    {!form.formState.errors.confirmPassword && passwordValue && form.getValues('confirmPassword') === passwordValue && (
                      <p className="text-sm font-medium text-green-600">Kata sandi sesuai!</p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Memperbarui...' : 'Atur Kata Sandi Baru'}
              </Button>
            </form>
          </Form>
        </div>
      </main>
      <Footer />
    </div>
  );
}