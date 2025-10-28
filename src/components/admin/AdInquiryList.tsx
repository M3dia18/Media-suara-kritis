"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, MessageSquare, Mail, Phone, Building, Globe } from 'lucide-react';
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

interface AdInquiryItem {
  id: string;
  name: string;
  address: string | null;
  company: string | null;
  phone: string | null;
  email: string;
  website: string | null;
  question_suggestion: string;
  created_at: string;
}

export function AdInquiryList() {
  const { user, profile, loading: authLoading } = useAuth();
  const [inquiries, setInquiries] = useState<AdInquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!user || (profile && profile.role !== 'admin')) {
      setError('Anda tidak memiliki izin untuk melihat daftar pertanyaan iklan.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('ad_inquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInquiries(data || []);
    } catch (err: any) {
      console.error('Error fetching ad inquiries:', err.message);
      setError(err.message || 'Gagal mengambil data pertanyaan iklan');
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
      toast.error('Anda tidak memiliki izin untuk menghapus pertanyaan iklan.');
      return;
    }
    try {
      const { error } = await supabase
        .from('ad_inquiries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Pertanyaan iklan berhasil dihapus!');
      fetchInquiries(); // Refresh the list
    } catch (err: any) {
      console.error('Error deleting ad inquiry:', err.message);
      toast.error(`Gagal menghapus pertanyaan iklan: ${err.message}`);
    }
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar pertanyaan iklan...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user || (profile && profile.role !== 'admin')) {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk melihat daftar pertanyaan iklan.</div>;
  }

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
            <MessageSquare className="mr-2 h-6 w-6 text-blue-700" /> Daftar Pertanyaan Iklan
          </CardTitle>
        </CardHeader>
        <CardContent>
          {inquiries.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada pertanyaan iklan yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Perusahaan</TableHead>
                    <TableHead>Telepon</TableHead>
                    <TableHead>Website</TableHead>
                    <TableHead>Pertanyaan/Saran</TableHead>
                    <TableHead>Tanggal Kirim</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inquiries.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-semibold">{item.name}</TableCell>
                      <TableCell>
                        <a href={`mailto:${item.email}`} className="text-blue-600 hover:underline flex items-center">
                          <Mail className="h-4 w-4 mr-1" /> {item.email}
                        </a>
                      </TableCell>
                      <TableCell>{item.company || 'N/A'}</TableCell>
                      <TableCell>{item.phone || 'N/A'}</TableCell>
                      <TableCell>
                        {item.website ? (
                          <a href={item.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
                            <Globe className="h-4 w-4 mr-1" /> Kunjungi
                          </a>
                        ) : 'N/A'}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.question_suggestion}</TableCell>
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus pertanyaan iklan dari "{item.name}" secara permanen.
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