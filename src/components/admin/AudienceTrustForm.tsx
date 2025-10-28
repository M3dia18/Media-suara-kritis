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
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  trust_level: z.coerce.number().min(0, "Nilai tidak boleh negatif.").max(100, "Nilai tidak boleh lebih dari 100.").optional(),
  independence_perception: z.coerce.number().min(0, "Nilai tidak boleh negatif.").max(100, "Nilai tidak boleh lebih dari 100.").optional(),
  created_at: z.date({
    required_error: "Tanggal metrik wajib diisi.",
  }),
});

type AudienceTrustFormValues = z.infer<typeof formSchema>;

interface AudienceTrustFormProps {
  onSuccess: () => void;
  initialData?: {
    id?: string;
    trust_level?: number | null;
    independence_perception?: number | null;
    created_at: string;
  };
}

export function AudienceTrustForm({ onSuccess, initialData }: AudienceTrustFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AudienceTrustFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      trust_level: initialData?.trust_level ?? undefined,
      independence_perception: initialData?.independence_perception ?? undefined,
      created_at: initialData?.created_at ? new Date(initialData.created_at) : new Date(),
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        trust_level: initialData.trust_level ?? undefined,
        independence_perception: initialData.independence_perception ?? undefined,
        created_at: new Date(initialData.created_at),
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: AudienceTrustFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola metrik kepercayaan audiens.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { trust_level, independence_perception, created_at } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('audience_trust_metrics')
          .update({
            trust_level: trust_level ?? null,
            independence_perception: independence_perception ?? null,
            created_at: created_at.toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('audience_trust_metrics')
          .insert({
            trust_level: trust_level ?? null,
            independence_perception: independence_perception ?? null,
            created_at: created_at.toISOString(),
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Metrik kepercayaan audiens berhasil diperbarui!' : 'Metrik kepercayaan audiens berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting audience trust metric:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} metrik kepercayaan audiens: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola metrik kepercayaan audiens.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="created_at"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="font-bold">Tanggal Metrik</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pilih tanggal</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormDescription>
                Tanggal metrik ini dicatat.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="trust_level"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tingkat Kepercayaan (%)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 85.0"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Tingkat kepercayaan audiens terhadap konten (0-100%).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="independence_perception"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Persepsi Independensi (%)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 90.0"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Persepsi audiens tentang independensi editorial (0-100%).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Metrik' : 'Tambah Metrik')}
        </Button>
      </form>
    </Form>
  );
}