"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useBookmarks } from '@/hooks/use-bookmarks';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface BookmarkButtonProps {
  newsId: string;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | null | undefined;
  size?: "default" | "sm" | "lg" | "icon" | null | undefined;
  showText?: boolean; // New prop to show/hide text
}

export function BookmarkButton({ newsId, className, variant = "ghost", size = "icon", showText = false }: BookmarkButtonProps) {
  const { user, loading: authLoading } = useAuth();
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  const bookmarked = isBookmarked(newsId);

  const handleToggleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent default link behavior if button is inside a link
    e.stopPropagation(); // Stop event propagation to parent elements

    if (authLoading) {
      toast.info('Memuat status autentikasi...');
      return;
    }

    if (!user) {
      toast.error('Anda harus login untuk menyimpan artikel.');
      return;
    }

    if (bookmarked) {
      await removeBookmark(newsId);
    } else {
      await addBookmark(newsId);
    }
  };

  return (
    <Button
      onClick={handleToggleBookmark}
      variant={variant}
      size={size}
      className={cn(
        "flex items-center",
        bookmarked ? "text-blue-700 hover:text-blue-800" : "text-gray-500 hover:text-gray-700",
        className
      )}
      disabled={authLoading}
    >
      {bookmarked ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
      {showText && <span className="ml-2">{bookmarked ? 'Tersimpan' : 'Simpan'}</span>}
    </Button>
  );
}