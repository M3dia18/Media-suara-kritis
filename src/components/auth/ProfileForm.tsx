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
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import Image from 'next/image';
import { AvatarSelector } from './AvatarSelector';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CalendarIcon, User as UserIcon, User2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

// Schema for form input (before transformation)
const profileFormInputSchema = z.object({
  first_name: z.string().max(50, "Nama depan tidak boleh lebih dari 50 karakter.").optional(),
  last_name: z.string().max(50, "Nama belakang tidak boleh lebih dari 50 karakter.").optional(),
  avatar_url: z.string().optional().or(z.literal('')),
  date_of_birth: z.date().optional().nullable(), // Allow null for date
  gender: z.enum(['Pria', 'Wanita']).optional().nullable(), // Allow null for gender
  role: z.enum(['user', 'admin']).optional(), // Role can only be 'user' or 'admin'
});

// Define input type for react-hook-form
type ProfileFormInput = z.input<typeof profileFormInputSchema>;

interface ProfileFormProps {
  onSuccess?: () => void;
  initialData?: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
    date_of_birth: string | null;
    gender: string | null;
    role: string;
  };
}

export function ProfileForm({ onSuccess, initialData }: ProfileFormProps) {
  const { user, profile: currentUserProfile, loading: authLoading, refetch: refetchAuth } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(initialData?.avatar_url || null);

  const form = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormInputSchema),
    defaultValues: {
      first_name: initialData?.first_name || '',
      last_name: initialData?.last_name || '',
      avatar_url: initialData?.avatar_url || '',
      date_of_birth: initialData?.date_of_birth ? new Date(initialData.date_of_birth) : null,
      gender: (initialData?.gender as 'Pria' | 'Wanita' | null) || null,
      role: (initialData?.role as 'user' | 'admin') || 'user',
    },
  });

  // Update form defaults when initialData changes (for admin editing)
  useEffect(() => {
    if (initialData) {
      form.reset({
        first_name: initialData.first_name || '',
        last_name: initialData.last_name || '',
        avatar_url: initialData.avatar_url || '',
        date_of_birth: initialData.date_of_birth ? new Date(initialData.date_of_birth) : null,
        gender: (initialData.gender as 'Pria' | 'Wanita' | null) || null,
        role: (initialData.role as 'user' | 'admin') || 'user',
      });
      setSelectedAvatarUrl(initialData.avatar_url);
    } else if (currentUserProfile) { // For current user's own profile page
      form.reset({
        first_name: currentUserProfile.first_name || '',
        last_name: currentUserProfile.last_name || '',
        avatar_url: currentUserProfile.avatar_url || '',
        date_of_birth: currentUserProfile.date_of_birth ? new Date(currentUserProfile.date_of_birth) : null,
        gender: (currentUserProfile.gender as 'Pria' | 'Wanita' | null) || null,
        role: (currentUserProfile.role as 'user' | 'admin') || 'user',
      });
      setSelectedAvatarUrl(currentUserProfile.avatar_url);
    }
  }, [initialData, currentUserProfile, form]);

  // Update form's avatar_url value when selectedAvatarUrl changes
  useEffect(() => {
    form.setValue('avatar_url', selectedAvatarUrl || '');
  }, [selectedAvatarUrl, form]);

  const onSubmit = async (values: ProfileFormInput) => {
    if (!user) {
      toast.error('Anda harus login untuk memperbarui profil.');
      return;
    }
    setIsSubmitting(true);

    const targetUserId = initialData?.id || user.id;
    const isEditingOwnProfile = targetUserId === user.id;
    const isCurrentUserAdmin = currentUserProfile?.role === 'admin';

    // Only allow role change if current user is admin and editing another user's profile
    const canChangeRole = isCurrentUserAdmin && !isEditingOwnProfile;

    const finalAvatarUrl = selectedAvatarUrl || null;
    const firstNameForDb = values.first_name === '' ? null : values.first_name;
    const lastNameForDb = values.last_name === '' ? null : values.last_name;
    const dateOfBirthForDb = values.date_of_birth ? format(values.date_of_birth, 'yyyy-MM-dd') : null;
    const genderForDb = values.gender || null;
    const roleForDb = canChangeRole ? values.role : initialData?.role || currentUserProfile?.role || 'user'; // Keep original role if not admin editing another user

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: firstNameForDb,
          last_name: lastNameForDb,
          avatar_url: finalAvatarUrl,
          date_of_birth: dateOfBirthForDb,
          gender: genderForDb,
          role: roleForDb,
          updated_at: new Date().toISOString(),
        })
        .eq('id', targetUserId);

      if (error) {
        throw error;
      }

      toast.success('Profil berhasil diperbarui!');
      refetchAuth(); // Refresh auth context to update current user's profile
      onSuccess?.();
    } catch (err: any) {
      console.error('Error updating profile:', err.message);
      toast.error(`Gagal memperbarui profil: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat profil...</div>;
  if (!user) return <div className="text-center py-8 text-red-500">Anda harus login untuk melihat profil.</div>;

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => String(currentYear - i)); // Last 100 years
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, '0'),
    label: format(new Date(2000, i, 1), 'MMMM', { locale: localeId }),
  }));

  const isCurrentUserAdmin = currentUserProfile?.role === 'admin';
  const isEditingOwnProfile = initialData?.id === user.id || !initialData; // If no initialData, it's own profile
  const canEditRole = isCurrentUserAdmin && !isEditingOwnProfile; // Only admin can change other users' roles

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
        {initialData ? `Edit Profil ${initialData.first_name || initialData.id}` : 'Edit Profil Anda'}
      </h2>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex flex-col items-center mb-6">
            <Avatar className="h-24 w-24 mb-4">
              <AvatarImage src={selectedAvatarUrl || undefined} alt={initialData?.first_name || currentUserProfile?.first_name || "User Avatar"} />
              <AvatarFallback className="text-4xl font-semibold bg-gray-200 text-gray-700">
                {(initialData?.first_name || currentUserProfile?.first_name)?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <FormItem className="w-full max-w-xs">
              <FormLabel className="text-gray-700 text-left block mb-2">Pilih Avatar</FormLabel>
              <FormControl>
                <AvatarSelector onSelectAvatar={setSelectedAvatarUrl} currentAvatarUrl={selectedAvatarUrl} />
              </FormControl>
              <FormMessage />
            </FormItem>
          </div>

          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 text-left block">Nama Depan</FormLabel>
                <FormControl>
                  <Input placeholder="Masukkan nama depan Anda" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="last_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 text-left block">Nama Belakang (Opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="Masukkan nama belakang Anda" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormItem className="flex flex-col">
            <FormLabel className="text-gray-700 text-left">Tanggal Lahir (Opsional)</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full pl-3 text-left font-normal",
                      !form.getValues('date_of_birth') && "text-muted-foreground"
                    )}
                  >
                    {form.getValues('date_of_birth') ? (
                      format(form.getValues('date_of_birth')!, "PPP", { locale: localeId })
                    ) : (
                      <span>Pilih tanggal lahir</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={form.getValues('date_of_birth') || undefined}
                  onSelect={(date) => form.setValue('date_of_birth', date || null, { shouldValidate: true })}
                  disabled={(date) =>
                    date > new Date() || date < new Date("1900-01-01")
                  }
                  initialFocus
                  locale={localeId}
                />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>

          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="text-gray-700 text-left">Jenis Kelamin (Opsional)</FormLabel>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value || ''}
                  className="flex justify-center space-x-4"
                >
                  <FormItem>
                    <FormLabel
                      htmlFor="gender-pria"
                      className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-blue-700 cursor-pointer"
                    >
                      <FormControl>
                        <RadioGroupItem value="Pria" id="gender-pria" className="sr-only" />
                      </FormControl>
                      <UserIcon className="mb-3 h-6 w-6 text-gray-600" />
                      Pria
                    </FormLabel>
                  </FormItem>

                  <FormItem>
                    <FormLabel
                      htmlFor="gender-wanita"
                      className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-blue-700 cursor-pointer"
                    >
                      <FormControl>
                        <RadioGroupItem value="Wanita" id="gender-wanita" className="sr-only" />
                      </FormControl>
                      <User2 className="mb-3 h-6 w-6 text-gray-600" />
                      Wanita
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
                <FormMessage />
              </FormItem>
            )}
          />

          {canEditRole && (
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold">Peran Pengguna</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih peran" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <Button
            type="submit"
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 rounded-md mt-6"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Menyimpan...' : 'SIMPAN PERUBAHAN'}
          </Button>
        </form>
      </Form>
    </div>
  );
}