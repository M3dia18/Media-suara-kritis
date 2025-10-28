"use client";

import React from 'react';
import { CommentItem, CommentItemProps } from './CommentItem'; // Import the new CommentItem component

interface CommentListDisplayProps {
  comments: CommentItemProps['comment'][];
  loadingComments: boolean;
  error: string | null;
  onReaction: (commentId: string, reactionType: 'like' | 'dislike') => void;
  currentUserLoggedIn: boolean;
}

export function CommentListDisplay({ comments, loadingComments, error, onReaction, currentUserLoggedIn }: CommentListDisplayProps) {
  if (loadingComments) {
    return <p className="text-center text-gray-500">Memuat komentar...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500">{error}</p>;
  }

  if (comments.length === 0) {
    return <p className="text-center text-gray-500">Belum ada komentar. Jadilah yang pertama berkomentar!</p>;
  }

  return (
    <div className="space-y-6">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          onReaction={onReaction}
          currentUserLoggedIn={currentUserLoggedIn}
        />
      ))}
    </div>
  );
}