"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBookmarks } from '@/hooks/use-bookmarks';
import { useAuth } from '@/hooks/use-auth';
import { Bookmark, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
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
import { toast } from 'sonner';

export function UserBookmarksList() {
  const { user, loading: authLoading } = useAuth();
  const { bookmarks, loading, error, removeBookmark } = useBookmarks();

  const handleDeleteBookmark = async (newsId: string, title: string) => {
    if (!user) {
      toast.error('Anda harus login untuk menghapus bookmark.');
      return;
    }
    await removeBookmark(newsId);
  };

  if (authLoading || loading) {
    return <div className="text-center py-8">Memuat artikel tersimpan Anda...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  }

  if (!user) {
    return <div className="text-center py-8 text-gray-500">Anda harus login untuk melihat artikel tersimpan Anda.</div>;
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
          <Bookmark className="mr-2 h-6 w-6 text-blue-700" /> Artikel Tersimpan
        </CardTitle>
      </CardHeader>
      <CardContent>
        {bookmarks.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Anda belum menyimpan artikel apa pun.</p>
        ) : (
          <div className="space-y-6">
            {bookmarks.map((bookmark) => (
              <div key={bookmark.id} className="flex items-start space-x-4 border-b pb-4 last:border-b-0 last:pb-0">
                <Link href={`/article/${bookmark.news.id}`} passHref>
                  <div className="relative w-24 h-16 flex-shrink-0 cursor-pointer">
                    <Image
                      src={bookmark.news.image_url || "https://via.placeholder.com/100x70/E0E0E0/808080?text=No+Image"}
                      alt={bookmark.news.title}
                      fill
                      className="object-cover rounded-md"
                      sizes="96px"
                    />
                  </div>
                </Link>
                <div className="flex-grow">
                  <Link href={`/article/${bookmark.news.id}`} passHref>
                    <h3 className="text-md font-semibold text-gray-900 leading-snug hover:text-blue-700 cursor-pointer">
                      {bookmark.news.title}
                    </h3>
                  </Link>
                  <div className="text-xs text-gray-600 mt-1">
                    <span>
                      {bookmark.news.news_date ? format(new Date(bookmark.news.news_date), 'dd MMMM yyyy', { locale: localeId }) : format(new Date(bookmark.news.created_at), 'dd MMMM yyyy', { locale: localeId })}
                    </span>
                  </div>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="flex-shrink-0 text-red-600 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Hapus Artikel Tersimpan?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Apakah Anda yakin ingin menghapus artikel "{bookmark.news.title}" dari daftar simpan Anda?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Batal</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteBookmark(bookmark.news.id, bookmark.news.title)}>Hapus</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}