"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Send, RefreshCcw } from 'lucide-react';
import Link from 'next/link';

interface CommentInputFormProps {
  user: any | null;
  profile: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
    date_of_birth: string | null;
    gender: string | null;
    role: string;
  } | null;
  submittingComment: boolean;
  onCommentSubmit: (commentContent: string, captchaInput: string) => void;
  maxCommentLength: number;
}

export function CommentInputForm({
  user,
  profile,
  submittingComment,
  onCommentSubmit,
  maxCommentLength,
}: CommentInputFormProps) {
  const [newComment, setNewComment] = useState('');
  const [captchaValue, setCaptchaValue] = useState('');
  const [userCaptchaInput, setUserCaptchaInput] = useState('');

  const generateCaptcha = useCallback(() => {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaValue(result);
  }, []);

  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  const handleSubmit = () => {
    onCommentSubmit(newComment, userCaptchaInput);
    setNewComment('');
    setUserCaptchaInput('');
    generateCaptcha(); // Generate new CAPTCHA after submission attempt
  };

  const remainingCharacters = maxCommentLength - newComment.length;

  return (
    <div className="mb-8 p-4 border rounded-lg bg-gray-50">
      {user ? (
        <>
          <div className="flex items-center mb-4">
            <Avatar className="h-9 w-9 mr-3">
              <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.first_name || "User"} />
              <AvatarFallback>{profile?.first_name ? profile.first_name[0] : 'U'}</AvatarFallback>
            </Avatar>
            <span className="font-semibold text-gray-800">
              {profile?.first_name || user.email}
            </span>
          </div>
          <Textarea
            placeholder="Tulis komentar Anda di sini..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={4}
            maxLength={maxCommentLength}
            className="mb-2 resize-none"
            disabled={submittingComment}
          />
          <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
            <span>{remainingCharacters} Karakter tersisa</span>
          </div>

          <div className="mb-4">
            <label htmlFor="captcha-input" className="block text-sm font-medium text-gray-700 mb-2">Verifikasi CAPTCHA</label>
            <div className="flex items-center space-x-2">
              <div className="flex-shrink-0 w-32 h-10 bg-gray-200 rounded-md flex items-center justify-center text-lg font-bold tracking-widest text-gray-700 select-none">
                {captchaValue}
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={generateCaptcha}
                className="flex-shrink-0"
                disabled={submittingComment}
              >
                <RefreshCcw className="h-4 w-4" />
              </Button>
              <Input
                id="captcha-input"
                placeholder="Masukkan CAPTCHA"
                className="flex-grow"
                value={userCaptchaInput}
                onChange={(e) => setUserCaptchaInput(e.target.value)}
                disabled={submittingComment}
              />
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={submittingComment || !newComment.trim() || remainingCharacters < 0 || !userCaptchaInput.trim()}
            className="bg-blue-700 hover:bg-blue-800 text-white w-full"
          >
            {submittingComment ? 'Mengirim...' : 'Kirim Komentar'}
            <Send className="h-4 w-4 ml-2" />
          </Button>
        </>
      ) : (
        <div className="text-center py-6">
          <p className="text-gray-600 mb-4">
            Anda harus login untuk dapat berkomentar.
          </p>
          <Link href="/login" passHref>
            <Button className="bg-yellow-500 hover:bg-yellow-600 text-white">
              Login untuk Berkomentar
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}