"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Mail, Phone, MapPin, Globe, Text, Printer, Eye, EyeOff, Map } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ContactInfoForm } from '@/components/admin/ContactInfoForm';
import { Toaster, toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { useContactInfo, ContactInfoItem } from '@/hooks/use-contact-info';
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
import Image from 'next/image';

export function ContactInfoList() {
  const { user, profile, loading: authLoading } = useAuth();
  const { contactInfo, loading, error, refetch } = useContactInfo({ onlyActive: false, sortBy: 'order_index' });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContactInfoItem | undefined>(undefined);

  const handleAddItem = () => {
    setEditingItem(undefined);
    setIsDialogOpen(true);
  };

  const handleEditItem = (item: ContactInfoItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDeleteItem = async (id: string, imageUrl: string | null) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus informasi kontak.');
      return;
    }
    try {
      // Delete image from storage if it exists and is a 'maps' type
      if (imageUrl && editingItem?.type === 'maps') {
        const urlParts = imageUrl.split('/');
        const bucketNameIndex = urlParts.indexOf('contact-barcodes');
        const filePath = urlParts.slice(bucketNameIndex + 1).join('/');
        const { error: storageError } = await supabase.storage.from('contact-barcodes').remove([filePath]);
        if (storageError) throw storageError;
      }

      const { error } = await supabase
        .from('contact_info')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Informasi kontak berhasil dihapus!');
      refetch();
    } catch (err: any) {
      console.error('Error deleting contact info:', err.message);
      toast.error(`Gagal menghapus informasi kontak: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch();
  };

  const getTypeIcon = (type: ContactInfoItem['type']) => {
    switch (type) {
      case 'address': return <MapPin className="h-4 w-4 mr-1" />;
      case 'email': return <Mail className="h-4 w-4 mr-1" />;
      case 'phone': return <Phone className="h-4 w-4 mr-1" />;
      case 'whatsapp': return <Phone className="h-4 w-4 mr-1" />;
      case 'social': return <Globe className="h-4 w-4 mr-1" />;
      case 'section': return <Text className="h-4 w-4 mr-1" />;
      case 'fax': return <Printer className="h-4 w-4 mr-1" />;
      case 'maps': return <Map className="h-4 w-4 mr-1" />;
      default: return null;
    }
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar informasi kontak...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user || profile?.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk mengelola informasi kontak.</div>;
  }

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Kelola Informasi Kontak</CardTitle>
          <Button onClick={handleAddItem} className="bg-blue-700 hover:bg-blue-800 text-white">
            <PlusCircle className="mr-2 h-4 w-4" /> Tambah Item Kontak Baru
          </Button>
        </CardHeader>
        <CardContent>
          {contactInfo.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada informasi kontak yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Label</TableHead>
                    <TableHead>Nilai</TableHead>
                    <TableHead>Barcode</TableHead>
                    <TableHead>Urutan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contactInfo.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="capitalize">{item.type}</TableCell>
                      <TableCell className="font-semibold flex items-center">{getTypeIcon(item.type)} {item.label}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {item.type === 'social' || item.type === 'email' || item.type === 'phone' || item.type === 'fax' || item.type === 'whatsapp' || item.type === 'maps' ? (
                          <a href={item.value} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {item.value}
                          </a>
                        ) : (
                          item.value
                        )}
                      </TableCell>
                      <TableCell>
                        {item.type === 'maps' && item.image_url ? (
                          <div className="relative w-16 h-16">
                            <Image src={item.image_url} alt="Barcode" fill className="object-contain" sizes="64px" unoptimized={true} />
                          </div>
                        ) : (
                          'N/A'
                        )}
                      </TableCell>
                      <TableCell>{item.order_index}</TableCell>
                      <TableCell>
                        {item.is_active ? (
                          <span className="flex items-center text-green-600">
                            <Eye className="h-4 w-4 mr-1" /> Aktif
                          </span>
                        ) : (
                          <span className="flex items-center text-red-600">
                            <EyeOff className="h-4 w-4 mr-1" /> Tidak Aktif
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMM yyyy HH:mm', { locale: localeId })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditItem(item)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus informasi kontak "{item.label}" secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteItem(item.id, item.image_url)}>Hapus</AlertDialogAction>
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Informasi Kontak' : 'Tambah Informasi Kontak Baru'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Perbarui detail informasi kontak.' : 'Isi detail untuk menambahkan informasi kontak baru.'}
            </DialogDescription>
          </DialogHeader>
          <ContactInfoForm onSuccess={handleFormSuccess} initialData={editingItem} />
        </DialogContent>
      </Dialog>
    </>
  );
}