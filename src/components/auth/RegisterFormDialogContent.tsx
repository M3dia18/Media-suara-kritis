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
import { Eye, EyeOff, CheckCircle, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

const passwordSchema = z.string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .regex(/[A-Z]/, "Kata sandi harus mengandung huruf besar.")
  .regex(/[a-z]/, "Kata sandi harus mengandung huruf kecil.")
  .regex(/[0-9]/, "Kata sandi harus mengandung angka.");

const formSchema = z.object({
  fullName: z.string().min(2, "Nama lengkap harus diisi."),
  phoneNumber: z.string()
    .min(9, "Nomor ponsel minimal 9 digit setelah +62.")
    .max(12, "Nomor ponsel maksimal 12 digit setelah +62.")
    .regex(/^\d+$/, "Nomor ponsel hanya boleh mengandung angka."),
  email: z.string().email("Alamat email tidak valid."),
  password: passwordSchema,
  confirmPassword: passwordSchema,
  captcha: z.string().min(1, "CAPTCHA wajib diisi."),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Konfirmasi kata sandi tidak cocok.",
  path: ["confirmPassword"],
});

interface RegisterFormDialogContentProps {
  onClose?: () => void; // New prop
}

export function RegisterFormDialogContent({ onClose }: RegisterFormDialogContentProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      email: '',
      password: '',
      confirmPassword: '',
      captcha: '',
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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log('Form submitted with values:', values);
    setIsSubmitting(true);
    try {
      if (values.captcha !== captchaValue) {
        form.setError('captcha', { message: 'CAPTCHA tidak cocok.' });
        toast.error('CAPTCHA tidak cocok. Silakan coba lagi.');
        generateCaptcha();
        setIsSubmitting(false);
        return;
      }

      const fullPhoneNumber = `+62${values.phoneNumber}`;
      console.log('Attempting Supabase signUp...');
      console.time('Supabase SignUp Duration'); // Start timer

      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            full_name: values.fullName,
            phone_number: fullPhoneNumber,
            first_name: values.fullName.split(' ')[0],
            last_name: values.fullName.split(' ').slice(1).join(' '),
          },
        },
      });

      console.timeEnd('Supabase SignUp Duration'); // End timer
      console.log('Supabase signUp response - data:', data);
      console.log('Supabase signUp response - error:', error);

      if (error) {
        throw error;
      }

      if (data.user && data.session) {
        toast.success('Pendaftaran berhasil! Anda akan diarahkan untuk melengkapi profil.');
        router.push('/complete-profile'); // Arahkan ke halaman pengisian profil
      } else if (data.user && !data.session) {
        // This means email confirmation is likely ON in Supabase settings
        toast.info('Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi akun, lalu login.');
        router.push('/login');
      } else {
        // Should not happen if data.user is null but no error
        toast.error('Pendaftaran gagal. Silakan coba lagi.');
      }
      onClose?.(); // Close the dialog after successful registration/redirection
    } catch (err: any) {
      console.error('Error during registration:', err.message);
      toast.error(`Pendaftaran gagal: ${err.message}`);
      generateCaptcha();
    } finally {
      setIsSubmitting(false);
      console.log('Submission process finished. isSubmitting set to false.');
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-center mb-4">
        <div className="relative w-20 h-20"> {/* Wrapper div for Image */}
          <Image
            src="/mpc-login-illustration.svg"
            alt="MPC Logo"
            fill
            className="object-contain"
            sizes="80px"
          />
        </div>
      </div>
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">REGISTER</h2>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 flex-grow flex flex-col">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nama Lengkap</FormLabel>
                <FormControl>
                  <Input placeholder="" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nomor Ponsel</FormLabel>
                <FormControl>
                  <div className="flex items-center border rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                    <span className="flex items-center justify-center h-10 px-3 bg-gray-100 text-gray-700 border-r rounded-l-md">
                      +62
                    </span>
                    <Input
                      type="tel"
                      placeholder=""
                      className="flex-grow border-none focus-visible:ring-0 focus-visible:ring-offset-0 rounded-l-none"
                      {...field}
                      value={field.value || ''}
                      onChange={(e) => {
                        const numericValue = e.target.value.replace(/\D/g, '');
                        field.onChange(numericValue);
                      }}
                    />
                  </div>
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
                <FormLabel>Alamat Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Buat Password</FormLabel>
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
                <FormLabel>Konfirmasi Password</FormLabel>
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
                  <p className="text-sm font-medium text-green-600">Password sesuai!</p>
                )}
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

          <Button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-md" disabled={isSubmitting}>
            {isSubmitting ? 'Membuat Akun...' : 'Buat Akun'}
          </Button>
        </form>
      </Form>

      <div className="mt-6 text-center text-sm text-gray-600">
        Sudah punya akun DUC?{' '}
        <Link href="/login" className="text-blue-700 hover:underline font-semibold">
          Log in
        </Link>
      </div>
    </div>
  );
}