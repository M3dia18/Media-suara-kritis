"use client";

import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Define the expected structure for the profile data
interface ProfileData {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
}

// Define the Comment interface
interface Comment {
  id: string;
  news_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles: ProfileData | null;
  email: string | null;
  likes_count: number;
  dislikes_count: number;
  user_reaction_type: 'like' | 'dislike' | null;
}

// Export the CommentItemProps interface
export interface CommentItemProps {
  comment: Comment;
  onReaction: (commentId: string, reactionType: 'like' | 'dislike') => void;
  currentUserLoggedIn: boolean;
}

export function CommentItem({ comment, onReaction, currentUserLoggedIn }: CommentItemProps) {
  return (
    <div className="flex items-start space-x-4 border-b pb-4 last:border-b-0 last:pb-0">
      <Avatar className="h-10 w-10">
        <AvatarImage src={comment.profiles?.avatar_url || undefined} alt={comment.profiles?.first_name || "User"} />
        <AvatarFallback>{comment.profiles?.first_name ? comment.profiles.first_name[0] : 'U'}</AvatarFallback>
      </Avatar>
      <div className="flex-grow">
        <div className="flex items-center space-x-2 mb-1">
          <span className="font-semibold text-gray-900">
            {comment.profiles?.first_name || comment.profiles?.last_name
              ? `${comment.profiles.first_name || ''} ${comment.profiles.last_name || ''}`.trim()
              : comment.email || 'Pengguna DUC'}
          </span>
          <span className="text-xs text-gray-500">
            {formatDistanceToNowStrict(new Date(comment.created_at), { addSuffix: true, locale: localeId })}
          </span>
        </div>
        <p className="text-gray-800 leading-relaxed">{comment.content}</p>
        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
          <Button
            variant="ghost"
            size="sm"
            className={cn("flex items-center space-x-1 px-2", comment.user_reaction_type === 'like' ? 'text-blue-700 hover:bg-blue-50' : 'hover:bg-gray-100')}
            onClick={() => onReaction(comment.id, 'like')}
            disabled={!currentUserLoggedIn}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>{comment.likes_count}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn("flex items-center space-x-1 px-2", comment.user_reaction_type === 'dislike' ? 'text-red-700 hover:bg-red-50' : 'hover:bg-gray-100')}
            onClick={() => onReaction(comment.id, 'dislike')}
            disabled={!currentUserLoggedIn}
          >
            <ThumbsDown className="h-4 w-4" />
            <span>{comment.dislikes_count}</span>
          </Button>
          <Button variant="ghost" size="sm" className="px-2 hover:bg-gray-100" disabled>
            Balas
          </Button>
        </div>
      </div>
    </div>
  );
}