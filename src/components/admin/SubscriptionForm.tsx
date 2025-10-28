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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SubscriptionItem } from '@/hooks/use-subscriptions';

const formSchema = z.object({
  user_id: z.string().uuid("ID pengguna tidak valid.").min(1, "ID pengguna wajib diisi."),
  status: z.enum(['active', 'cancelled', 'trial', 'expired'], {
    required_error: "Status langganan wajib diisi.",
  }),
  start_date: z.date({
    required_error: "Tanggal mulai wajib diisi.",
  }),
  end_date: z.date().nullable().optional(),
  plan_type: z.string().optional(),
  amount_paid: z.coerce.number().min(0, "Jumlah pembayaran tidak boleh negatif.").optional(),
});

type SubscriptionFormValues = z.infer<typeof formSchema>;

interface SubscriptionFormProps {
  onSuccess: () => void;
  initialData?: SubscriptionItem;
}

export function SubscriptionForm({ onSuccess, initialData }: SubscriptionFormProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SubscriptionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      user_id: initialData?.user_id || '',
      status: (initialData?.status as 'active' | 'cancelled' | 'trial' | 'expired') || 'active',
      start_date: initialData?.start_date ? new Date(initialData.start_date) : new Date(),
      end_date: initialData?.end_date ? new Date(initialData.end_date) : null,
      plan_type: initialData?.plan_type || '',
      amount_paid: initialData?.amount_paid ?? undefined,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        user_id: initialData.user_id,
        status: (initialData.status as 'active' | 'cancelled' | 'trial' | 'expired'),
        start_date: new Date(initialData.start_date),
        end_date: initialData.end_date ? new Date(initialData.end_date) : null,
        plan_type: initialData.plan_type || '',
        amount_paid: initialData.amount_paid ?? undefined,
      });
    }
  }, [initialData, form]);

  const onSubmit = async (values: SubscriptionFormValues) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk mengelola langganan.');
      return;
    }
    setIsSubmitting(true);
    try {
      const { user_id, status, start_date, end_date, plan_type, amount_paid } = values;

      let error = null;
      if (initialData?.id) {
        const { error: updateError } = await supabase
          .from('subscriptions')
          .update({
            user_id,
            status,
            start_date: start_date.toISOString(),
            end_date: end_date ? end_date.toISOString() : null,
            plan_type: plan_type || null,
            amount_paid: amount_paid ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', initialData.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('subscriptions')
          .insert({
            user_id,
            status,
            start_date: start_date.toISOString(),
            end_date: end_date ? end_date.toISOString() : null,
            plan_type: plan_type || null,
            amount_paid: amount_paid ?? null,
          });
        error = insertError;
      }

      if (error) throw error;

      toast.success(initialData?.id ? 'Langganan berhasil diperbarui!' : 'Langganan berhasil ditambahkan!');
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting subscription:', err.message);
      toast.error(`Gagal ${initialData?.id ? 'memperbarui' : 'menambahkan'} langganan: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) return <div className="text-center py-8">Memuat data pengguna...</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola langganan.</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="user_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">ID Pengguna</FormLabel>
              <FormControl>
                <Input placeholder="Masukkan ID pengguna (UUID)" {...field} />
              </FormControl>
              <FormDescription>
                ID unik pengguna yang berlangganan.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Status Langganan</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="cancelled">Dibatalkan</SelectItem>
                  <SelectItem value="trial">Uji Coba</SelectItem>
                  <SelectItem value="expired">Kedaluwarsa</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Status langganan pengguna.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="plan_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Tipe Paket (Opsional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Bulanan, Tahunan, Premium" {...field} />
              </FormControl>
              <FormDescription>
                Tipe paket langganan (misal: Bulanan, Tahunan, Premium).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount_paid"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-bold">Jumlah Pembayaran (Opsional)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 50000.00"
                  {...field}
                  value={field.value === undefined || field.value === null ? '' : String(field.value)}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === '' ? undefined : Number(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                Jumlah yang dibayarkan untuk langganan ini.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="start_date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="font-bold">Tanggal Mulai</FormLabel>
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
                        <span>Pilih tanggal mulai</span>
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
                Tanggal langganan dimulai.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="end_date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="font-bold">Tanggal Berakhir (Opsional)</FormLabel>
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
                        <span>Pilih tanggal berakhir</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value || undefined}
                    onSelect={(date) => field.onChange(date || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormDescription>
                Tanggal langganan berakhir. Biarkan kosong jika tidak ada tanggal berakhir.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : (initialData?.id ? 'Perbarui Langganan' : 'Tambah Langganan')}
        </Button>
      </form>
    </Form>
  );
}