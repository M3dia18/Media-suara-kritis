"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2, Users, Mail, User as UserIcon } from 'lucide-react';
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
import { Toaster, toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { ProfileForm } from '@/components/auth/ProfileForm'; // Reusing ProfileForm for editing

interface ProfileItem {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  date_of_birth: string | null;
  gender: string | null;
  role: string;
  updated_at: string;
  email: string | null; // Will be fetched separately
}

interface AuthUserDetail {
  id: string;
  email: string;
  created_at: string;
}

export function UserList() {
  const { user, profile, loading: authLoading, refetch: refetchAuth } = useAuth();
  const [profiles, setProfiles] = useState<ProfileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | undefined>(undefined);

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!user || (profile && profile.role !== 'admin')) {
      setError('Anda tidak memiliki izin untuk melihat daftar pengguna.');
      setLoading(false);
      return;
    }

    try {
      // Fetch all profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      if (!profilesData || profilesData.length === 0) {
        setProfiles([]);
        setLoading(false);
        return;
      }

      // Extract unique user IDs from profiles
      const userIds = [...new Set(profilesData.map(p => p.id))];

      // Fetch user emails from auth.users using RPC
      let authUserMap = new Map<string, string>();
      if (userIds.length > 0) {
        const { data: authUserDetails, error: rpcError } = await supabase.rpc('get_auth_user_details', { user_ids: userIds });
        if (rpcError) {
          console.warn('RPC Error fetching auth user details for user list:', rpcError.message);
        } else {
          authUserMap = new Map((authUserDetails as AuthUserDetail[] || []).map((u: AuthUserDetail) => [u.id, u.email]));
        }
      }

      const combinedProfiles: ProfileItem[] = profilesData.map((p: any) => ({
        ...p,
        email: authUserMap.get(p.id) || null,
      }));

      setProfiles(combinedProfiles);

    } catch (err: any) {
      console.error('Error fetching profiles:', err.message);
      setError(err.message || 'Gagal mengambil data profil pengguna');
    } finally {
      setLoading(false);
    }
  }, [user, profile]);

  useEffect(() => {
    if (!authLoading) {
      fetchProfiles();
    }
  }, [fetchProfiles, authLoading]);

  const handleEditProfile = (id: string) => {
    setEditingProfileId(id);
    setIsDialogOpen(true);
  };

  const handleDeleteProfile = async (id: string, name: string) => {
    if (!user || profile?.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus profil pengguna.');
      return;
    }
    if (id === user.id) {
      toast.error('Anda tidak dapat menghapus profil Anda sendiri.');
      return;
    }
    try {
      // Deleting a user from auth.users will cascade delete their profile
      const { error } = await supabase.auth.admin.deleteUser(id);

      if (error) throw error;
      toast.success(`Profil pengguna "${name}" berhasil dihapus!`);
      fetchProfiles(); // Refresh the list
    } catch (err: any) {
      console.error('Error deleting user profile:', err.message);
      toast.error(`Gagal menghapus profil pengguna: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    fetchProfiles(); // Refresh profiles list
    refetchAuth(); // Also refetch auth context to update current user's profile if it was edited
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar pengguna...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user || (profile && profile.role !== 'admin')) {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk melihat daftar pengguna.</div>;
  }

  const editingProfileData = editingProfileId ? profiles.find(p => p.id === editingProfileId) : undefined;

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold text-gray-900">Daftar Pengguna</CardTitle>
        </CardHeader>
        <CardContent>
          {profiles.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada pengguna yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Pengguna</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Tanggal Lahir</TableHead>
                    <TableHead>Jenis Kelamin</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Terakhir Diperbarui</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profiles.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={item.avatar_url || undefined} alt={item.first_name || "User"} />
                            <AvatarFallback>{item.first_name ? item.first_name[0] : 'U'}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-semibold">
                              {item.first_name || item.last_name
                                ? `${item.first_name || ''} ${item.last_name || ''}`.trim()
                                : 'Pengguna DUC'}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.email ? (
                          <a href={`mailto:${item.email}`} className="text-blue-600 hover:underline flex items-center">
                            <Mail className="h-4 w-4 mr-1" /> {item.email}
                          </a>
                        ) : 'N/A'}
                      </TableCell>
                      <TableCell>{item.date_of_birth ? format(new Date(item.date_of_birth), 'dd MMM yyyy', { locale: localeId }) : 'N/A'}</TableCell>
                      <TableCell>{item.gender || 'N/A'}</TableCell>
                      <TableCell className="capitalize">{item.role}</TableCell>
                      <TableCell>{format(new Date(item.updated_at), 'dd MMM yyyy HH:mm', { locale: localeId })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditProfile(item.id)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={item.id === user.id}>
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus pengguna "{item.first_name || item.email}" secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteProfile(item.id, item.first_name || item.email || 'Pengguna')}>Hapus</AlertDialogAction>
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
        <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>Edit Profil Pengguna</DialogTitle>
            <DialogDescription>
              Perbarui detail profil untuk {editingProfileData?.first_name || editingProfileData?.email}.
            </DialogDescription>
          </DialogHeader>
          {editingProfileData && (
            <ProfileForm onSuccess={handleFormSuccess} initialData={editingProfileData} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}