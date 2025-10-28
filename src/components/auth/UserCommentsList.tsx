"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNowStrict } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { MessageCircle } from 'lucide-react';
import Link from 'next/link';
import NextImage from 'next/image'; // Changed import name from Image to NextImage

interface UserCommentItem {
  id: string;
  news_id: string;
  content: string;
  created_at: string;
  news: {
    title: string | null;
  } | null;
}

export function UserCommentsList() {
  const { user, profile, loading: authLoading } = useAuth();
  const [comments, setComments] = useState<UserCommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserComments = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          id,
          news_id,
          content,
          created_at,
          news(title)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setComments(data as any as UserCommentItem[] || []); // FIX: Added 'as any as' for type assertion
    } catch (err: any) {
      console.error('Error fetching user comments:', err.message);
      setError(err.message || 'Gagal memuat komentar Anda.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) {
      fetchUserComments();
    } else if (!authLoading && !user) {
      setComments([]);
      setLoading(false);
    }
  }, [fetchUserComments, authLoading, user]);

  if (authLoading || loading) {
    return <div className="text-center py-8">Memuat komentar Anda...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  }

  if (!user) {
    return <div className="text-center py-8 text-gray-500">Anda harus login untuk melihat komentar Anda.</div>;
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-900 flex items-center">
          <MessageCircle className="mr-2 h-6 w-6 text-blue-700" /> Komentar Saya
        </CardTitle>
      </CardHeader>
      <CardContent>
        {comments.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Anda belum membuat komentar apa pun.</p>
        ) : (
          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment.id} className="flex items-start space-x-4 border-b pb-4 last:border-b-0 last:pb-0">
                <Link href={`/article/${comment.news_id}`} passHref>
                  <div className="relative w-24 h-16 flex-shrink-0 cursor-pointer">
                    {/* Assuming news has an image_url, otherwise use a placeholder */}
                    <NextImage // Changed to NextImage
                      src={comment.news?.title ? "https://via.placeholder.com/100x70/E0E0E0/808080?text=News" : "https://via.placeholder.com/100x70/E0E0E0/808080?text=No+Image"}
                      alt={comment.news?.title || "News Article"}
                      fill
                      className="object-cover rounded-md"
                      sizes="96px"
                    />
                  </div>
                </Link>
                <div className="flex-grow">
                  <div className="flex items-center space-x-2 mb-1">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.first_name || "User"} />
                      <AvatarFallback>{profile?.first_name ? profile.first_name[0] : 'U'}</AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-gray-900">
                      {profile?.first_name || user.email}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNowStrict(new Date(comment.created_at), { addSuffix: true, locale: localeId })}
                    </span>
                  </div>
                  <p className="text-gray-800 leading-relaxed mb-2">{comment.content}</p>
                  {comment.news?.title && (
                    <p className="text-sm text-gray-600">
                      Pada artikel: <Link href={`/article/${comment.news_id}`} className="text-blue-700 hover:underline">{comment.news.title}</Link>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}