"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Toaster, toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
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

interface CommentItem {
  id: string;
  news_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles: {
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
  } | null;
  news: {
    title: string | null;
  } | null;
  email: string | null; // To store email fetched from auth.users
}

interface AuthUserDetail {
  id: string;
  email: string;
  created_at: string;
}

export function CommentList() {
  const { user, profile, loading: authLoading } = useAuth();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!user || (profile && profile.role !== 'admin')) {
      setError('Anda tidak memiliki izin untuk melihat daftar komentar.');
      setLoading(false);
      return;
    }

    try {
      // Step 1: Fetch comments with nested profiles and news titles
      const { data: commentsData, error: commentsError } = await supabase
        .from('comments')
        .select(`
          id,
          news_id,
          user_id,
          content,
          created_at,
          profiles(first_name, last_name, avatar_url),
          news(title)
        `)
        .order('created_at', { ascending: false });

      if (commentsError) throw commentsError;

      if (!commentsData || commentsData.length === 0) {
        setComments([]);
        setLoading(false);
        return;
      }

      // Extract unique user IDs from comments
      const userIds = [...new Set(commentsData.map(c => c.user_id))];

      // Step 2: Fetch user emails from auth.users using RPC
      let authUserMap = new Map<string, string>();
      if (userIds.length > 0) {
        const { data: authUserDetails, error: rpcError } = await supabase.rpc('get_auth_user_details', { user_ids: userIds });
        if (rpcError) {
          console.warn('RPC Error fetching auth user details for comments:', rpcError.message);
        } else {
          authUserMap = new Map((authUserDetails as AuthUserDetail[] || []).map((u: AuthUserDetail) => [u.id, u.email]));
        }
      }

      // Step 3: Combine data and explicitly map nested objects
      const formattedComments: CommentItem[] = commentsData.map((comment: any) => ({
        id: comment.id,
        news_id: comment.news_id,
        user_id: comment.user_id,
        content: comment.content,
        created_at: comment.created_at,
        profiles: comment.profiles ? {
          first_name: comment.profiles.first_name,
          last_name: comment.profiles.last_name,
          avatar_url: comment.profiles.avatar_url,
        } : null,
        news: comment.news ? {
          title: comment.news.title,
        } : null,
        email: authUserMap.get(comment.user_id) || null,
      }));

      setComments(formattedComments);

    } catch (err: any) {
      console.error('Error fetching comments:', err.message);
      setError(err.message || 'Gagal mengambil data komentar');
    } finally {
      setLoading(false);
    }
  }, [user, profile]);

  useEffect(() => {
    if (!authLoading) {
      fetchComments();
    }
  }, [fetchComments, authLoading]);

  const handleDeleteComment = async (commentId: string) => {
    if (!user || (profile && profile.role !== 'admin')) {
      toast.error('Anda tidak memiliki izin untuk menghapus komentar.');
      return;
    }
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
      toast.success('Komentar berhasil dihapus!');
      fetchComments(); // Refresh the list
    } catch (err: any) {
      console.error('Error deleting comment:', err.message);
      toast.error(`Gagal menghapus komentar: ${err.message}`);
    }
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat daftar komentar...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!user || (profile && profile.role !== 'admin')) {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk melihat daftar komentar.</div>;
  }

  return (
    <>
      <Toaster richColors />
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
            <MessageCircle className="mr-2 h-6 w-6 text-blue-700" /> Daftar Komentar
          </CardTitle>
        </CardHeader>
        <CardContent>
          {comments.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Tidak ada komentar yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No.</TableHead>
                    <TableHead>Pengguna</TableHead>
                    <TableHead>Komentar</TableHead>
                    <TableHead>Artikel Berita</TableHead>
                    <TableHead>Tanggal Dibuat</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comments.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={item.profiles?.avatar_url || undefined} alt={item.profiles?.first_name || "User"} />
                            <AvatarFallback>{item.profiles?.first_name ? item.profiles.first_name[0] : 'U'}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-semibold">
                              {item.profiles?.first_name || item.profiles?.last_name
                                ? `${item.profiles.first_name || ''} ${item.profiles.last_name || ''}`.trim()
                                : item.email || 'Pengguna DUC'}
                            </span>
                            {item.email && <span className="text-xs text-gray-500">{item.email}</span>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.content}</TableCell>
                      <TableCell>
                        {item.news?.title ? (
                          <Link href={`/article/${item.news_id}`} className="text-blue-600 hover:underline">
                            {item.news.title}
                          </Link>
                        ) : 'N/A'}
                      </TableCell>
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus komentar secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteComment(item.id)}>Hapus</AlertDialogAction>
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