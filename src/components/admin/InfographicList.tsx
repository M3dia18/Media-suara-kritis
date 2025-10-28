"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Download } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { InfographicForm } from '@/components/admin/InfographicForm';
import { Toaster, toast } from 'sonner';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { useInfographics, InfographicItem } from '@/hooks/use-infographics'; // Import useInfographics
import { exportToPdf } from '@/lib/utils'; // Import exportToPdf

export function InfographicList() {
  const { user, profile, loading: authLoading } = useAuth();
  const { infographics, loading, error, refetch } = useInfographics({ limit: 100 }); // Fetch all infographics
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInfographic, setEditingInfographic] = useState<InfographicItem | undefined>(undefined);

  const handleAddInfographic = () => {
    setEditingInfographic(undefined);
    setIsDialogOpen(true);
  };

  const handleEditInfographic = (item: InfographicItem) => {
    setEditingInfographic(item);
    setIsDialogOpen(true);
  };

  const handleDeleteInfographic = async (id: string, imageUrl: string | null) => {
    if (confirm('Apakah Anda yakin ingin menghapus infografik ini?')) {
      try {
        // Delete image from storage if it exists
        if (imageUrl) {
          const urlParts = imageUrl.split('/');
          const bucketNameIndex = urlParts.indexOf('infographic-images');
          const filePath = urlParts.slice(bucketNameIndex + 1).join('/');
          const { error: storageError } = await supabase.storage.from('infographic-images').remove([filePath]);
          if (storageError) throw storageError;
        }

        const { error } = await supabase
          .from('infographics')
          .delete()
          .eq('id', id);

        if (error) throw error;
        toast.success('Infografik berhasil dihapus!');
        refetch(); // Refresh the list
      } catch (err: any) {
        console.error('Error deleting infographic:', err.message);
        toast.error(`Gagal menghapus infografik: ${err.message}`);
      }
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch(); // Refresh infographics list
  };

  const handleExportInfographicsPdf = () => {
    exportToPdf('infographic-list-content', 'daftar_infografik.pdf');
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar infografik...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user) return <div className="text-center py-8 text-gray-500">Anda harus login untuk melihat dan mengelola infografik Anda.</div>;

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Daftar Infografik</CardTitle>
          <div className="flex space-x-2">
            <Button onClick={handleAddInfographic} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Infografik Baru
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportInfographicsPdf} disabled={infographics.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {infographics.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada infografik yang ditemukan.</p>
          ) : (
            <div id="infographic-list-content" className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Judul</TableHead>
                    <TableHead>Gambar</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {infographics.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-semibold">{item.title}</TableCell>
                      <TableCell>
                        {item.image_url ? (
                          <div className="relative w-20 h-12">
                            <Image src={item.image_url} alt={item.title} fill className="rounded-md object-cover" sizes="80px" />
                          </div>
                        ) : (
                          <span className="text-gray-400">Tidak ada gambar</span>
                        )}
                      </TableCell>
                      <TableCell>{format(new Date(item.created_at), 'dd MMM yyyy HH:mm', { locale: id })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditInfographic(item)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteInfographic(item.id, item.image_url)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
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
            <DialogTitle>{editingInfographic ? 'Edit Infografik' : 'Tambah Infografik Baru'}</DialogTitle>
            <DialogDescription>
              {editingInfographic ? 'Perbarui detail infografik.' : 'Isi detail untuk menambahkan infografik baru.'}
            </DialogDescription>
          </DialogHeader>
          <InfographicForm onSuccess={handleFormSuccess} initialData={editingInfographic} />
        </DialogContent>
      </Dialog>
    </>
  );
}