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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Image from 'next/image';
import Link from 'next/link'; // Keep Link for potential future use, but remove from current render
import { useRouter } from 'next/navigation';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { User, User2 } from 'lucide-react'; // Import icons
import { cn } from '@/lib/utils'; // Import cn for utility classes
import { format } from 'date-fns'; // Import format for date formatting
import { id } from 'date-fns/locale'; // Import Indonesian locale

const formSchema = z.object({
  day: z.string().min(1, "Hari wajib diisi."),
  month: z.string().min(1, "Bulan wajib diisi."),
  year: z.string().min(1, "Tahun wajib diisi."),
  gender: z.enum(['Pria', 'Wanita'], {
    required_error: "Jenis kelamin wajib diisi.",
  }),
}).refine(data => {
  // Validate if the combined date is a real date
  const date = new Date(`${data.year}-${data.month}-${data.day}`);
  return !isNaN(date.getTime()) && 
         date.getFullYear() === parseInt(data.year) && 
         (date.getMonth() + 1) === parseInt(data.month) && 
         date.getDate() === parseInt(data.day);
}, {
  message: "Tanggal lahir tidak valid.",
  path: ["day"], // Attach error to the day field
});

interface ProfileCompletionFormProps {
  onSuccess: () => void;
  onSkip: () => void; // New prop for "Nanti Saja" action
}

export function ProfileCompletionForm({ onSuccess, onSkip }: ProfileCompletionFormProps) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      day: undefined,
      month: undefined,
      year: undefined,
      gender: undefined,
    },
  });

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('date_of_birth, gender')
          .eq('id', user.id)
          .single();

        if (profileData) {
          const dob = profileData.date_of_birth ? new Date(profileData.date_of_birth) : null;
          form.reset({
            day: dob ? format(dob, 'dd') : undefined,
            month: dob ? format(dob, 'MM') : undefined,
            year: dob ? format(dob, 'yyyy') : undefined,
            gender: profileData.gender || undefined,
          });
        }
      } else {
        router.push('/login'); // Redirect if not logged in
      }
    };
    fetchUser();
  }, [router, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!userId) {
      toast.error('Pengguna tidak terautentikasi.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { day, month, year, gender } = values;
      const date_of_birth = `${year}-${month}-${day}`; // Format as YYYY-MM-DD

      const { error } = await supabase
        .from('profiles')
        .update({ date_of_birth, gender })
        .eq('id', userId);

      if (error) {
        throw error;
      }

      toast.success('Profil berhasil dilengkapi!');
      onSuccess(); // Call onSuccess prop
    } catch (err: any) {
      console.error('Error completing profile:', err.message);
      toast.error(`Gagal melengkapi profil: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => String(currentYear - i)); // Last 100 years
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, '0'),
    label: format(new Date(2000, i, 1), 'MMMM', { locale: id }),
  }));

  return (
    <div className="text-center p-6">
      <div className="flex justify-center mb-4">
        <div className="relative w-[120px] h-[120px]"> {/* Wrapper div for Image */}
          <Image
            src="/mpc-login-illustration.svg"
            alt="Profile Completion Illustration"
            fill
            className="object-contain"
            sizes="120px"
          />
        </div>
      </div>
      
      <p className="text-md text-gray-800 mb-6">
        Untuk melayani Anda lebih baik, mohon lengkapi data di bawah ini.
      </p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormItem className="flex flex-col">
            <FormLabel className="text-gray-700 text-left">Tanggal Lahir</FormLabel>
            <div className="grid grid-cols-3 gap-2">
              <FormField
                control={form.control}
                name="day"
                render={({ field }) => (
                  <FormItem>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Tanggal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {days.map((day) => (
                          <SelectItem key={day} value={day}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="month"
                render={({ field }) => (
                  <FormItem>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Bulan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {months.map((month) => (
                          <SelectItem key={month.value} value={month.value}>
                            {month.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Tahun" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormMessage /> {/* Display general date validation error here */}
          </FormItem>

          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="text-gray-700 text-left">Jenis Kelamin</FormLabel>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex justify-center space-x-4"
                >
                  {/* Opsi untuk Pria */}
                  <FormItem>
                    <FormLabel
                      htmlFor="gender-pria"
                      className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-blue-700 cursor-pointer"
                    >
                      <FormControl>
                        <RadioGroupItem value="Pria" id="gender-pria" className="sr-only" />
                      </FormControl>
                      <User className="mb-3 h-6 w-6 text-gray-600" />
                      Pria
                    </FormLabel>
                  </FormItem>

                  {/* Opsi untuk Wanita */}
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

          <Button
            type="submit"
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-md mt-6"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Menyimpan...' : 'SIMPAN'}
          </Button>
        </form>
      </Form>

      <Button variant="link" className="text-blue-700 hover:underline text-sm mt-4" onClick={onSkip}>
        Nanti Saja
      </Button>
    </div>
  );
}