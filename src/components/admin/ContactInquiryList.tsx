"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, MessageSquare, Mail, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Toaster, toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ContactInquiryItem {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  created_at: string;
}

export function ContactInquiryList() {
  const { user, profile, loading: authLoading } = useAuth();
  const [inquiries, setInquiries] = useState<ContactInquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!user || (profile && profile.role !== 'admin')) {
      setError('Anda tidak memiliki izin untuk melihat daftar pertanyaan kontak.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('contact_inquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInquiries(data || []);
    } catch (err: any) {
      console.error('Error fetching contact inquiries:', err.message);
      setError(err.message || 'Gagal mengambil data pertanyaan kontak');
    } finally {
      setLoading(false);
    }
  }, [user, profile]);

  useEffect(() => {
    if (!authLoading) {
      fetchInquiries();
    }
  }, [fetchInquiries, authLoading]);

  const handleDeleteInquiry = async (id: string) => {
    if (!user || (profile && profile.role !== 'admin')) {
      toast.error('Anda tidak memiliki izin untuk menghapus pertanyaan kontak.');
      return;
    }
    try {
      const { error } = await supabase
        .from('contact_inquiries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Pertanyaan kontak berhasil dihapus!');
      fetchInquiries(); // Refresh the list
    } catch (err: any) {
      console.error('Error deleting contact inquiry:', err.message);
      toast.error(`Gagal menghapus pertanyaan kontak: ${err.message}`);
    }
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar pertanyaan kontak...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user || (profile && profile.role !== 'admin')) {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk melihat daftar pertanyaan kontak.</div>;
  }

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
            <MessageSquare className="mr-2 h-6 w-6 text-blue-700" /> Daftar Pertanyaan Kontak
          </CardTitle>
        </CardHeader>
        <CardContent>
          {inquiries.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada pertanyaan kontak yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Subjek</TableHead>
                    <TableHead>Pesan</TableHead>
                    <TableHead>Tanggal Kirim</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inquiries.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-semibold flex items-center">
                        <User className="h-4 w-4 mr-1" /> {item.name}
                      </TableCell>
                      <TableCell>
                        <a href={`mailto:${item.email}`} className="text-blue-600 hover:underline flex items-center">
                          <Mail className="h-4 w-4 mr-1" /> {item.email}
                        </a>
                      </TableCell>
                      <TableCell>{item.subject || 'N/A'}</TableCell>
                      <TableCell className="max-w-xs truncate">{item.message}</TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMM yyyy HH:mm', { locale: localeId })}</TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus pertanyaan kontak dari "{item.name}" secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteInquiry(item.id)}>Hapus</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}