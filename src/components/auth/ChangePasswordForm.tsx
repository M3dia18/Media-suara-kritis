"use client";

import React, { useState } from 'react';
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
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Eye, EyeOff, CheckCircle, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // FIX: Added imports for Card components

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

interface ChangePasswordFormProps {
  onSuccess?: () => void;
}

export function ChangePasswordForm({ onSuccess }: ChangePasswordFormProps) {
  const { user, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      toast.error('Anda harus login untuk mengubah kata sandi.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (error) {
        throw error;
      }

      toast.success('Kata sandi Anda berhasil diperbarui!');
      form.reset();
      onSuccess?.();
    } catch (err: any) {
      console.error('Error updating password:', err.message);
      toast.error(`Gagal memperbarui kata sandi: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user) return <div className="text-center py-8 text-red-500">Anda harus login untuk mengubah kata sandi.</div>;

  return (
    <Card className="shadow-lg p-6">
      <CardHeader className="mb-6 p-0">
        <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
          <Lock className="mr-2 h-6 w-6 text-blue-700" /> Ubah Kata Sandi
        </CardTitle>
      </CardHeader>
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
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 rounded-md"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Memperbarui...' : 'Ubah Kata Sandi'}
          </Button>
        </form>
      </Form>
    </Card>
  );
}