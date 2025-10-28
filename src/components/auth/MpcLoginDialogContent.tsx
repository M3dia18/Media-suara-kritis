"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react'; // Import icons for password visibility

const loginSchema = z.object({
  email: z.string().email("Alamat email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

interface MpcLoginDialogContentProps {
  onClose?: () => void;
}

export function MpcLoginDialogContent({ onClose }: MpcLoginDialogContentProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleLogin = async (values: z.infer<typeof loginSchema>) => {
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        throw error;
      }

      if (data.user && data.session) {
        toast.success('Login berhasil!');
        // Pengalihan akan ditangani oleh onAuthStateChange di halaman /login
        onClose?.(); // Tutup dialog setelah login berhasil
      } else {
        toast.error('Login gagal atau tidak ada sesi.');
      }
    } catch (err: any) {
      console.error('Error during login:', err.message);
      toast.error(`Login gagal: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="text-center p-6">
      <div className="flex justify-center mb-4">
        <div className="relative w-[120px] h-[120px]"> {/* Wrapper div for Image */}
          <Image
            src="/mpc-login-illustration.svg"
            alt="MPC Illustration"
            fill
            className="object-contain"
            sizes="120px"
          />
        </div>
      </div>
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">LOG IN</h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-4">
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
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 text-left block">Kata Sandi</FormLabel>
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
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="text-right text-sm">
            <Link href="/forgot-password" className="text-blue-700 hover:underline">
              Lupa Kata Sandi?
            </Link>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-3 rounded-md flex items-start text-sm mb-4">
            <div className="relative w-6 h-6 mr-2 mt-1 flex-shrink-0"> {/* Wrapper div for Image */}
              <Image
                src="/mpc-login-illustration.svg"
                alt="MPC Logo"
                fill
                className="object-contain"
                sizes="24px"
              />
            </div>
            <p className="text-left">
              Satu Akun untuk semua kesenangan! Jika Anda adalah anggota DUC, Anda dapat menggunakan ID DUC Anda untuk masuk di sini dan di semua ekosistem di dalamnya.
            </p>
          </div>

          <Button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-md" disabled={isSubmitting}>
            {isSubmitting ? 'Masuk...' : 'Masuk'}
          </Button>
        </form>
      </Form>

      <div className="mt-6 text-center text-sm text-gray-600">
        Belum menjadi anggota DUC?{' '}
        <Link href="/daftar-duc" className="text-blue-700 hover:underline font-semibold">
          Daftar Sekarang
        </Link>
      </div>
    </div>
  );
}