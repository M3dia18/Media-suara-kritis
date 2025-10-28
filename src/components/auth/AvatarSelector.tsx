"use client";

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface AvatarSelectorProps {
  onSelectAvatar: (url: string) => void;
  currentAvatarUrl: string | null | undefined;
}

const defaultAvatars = [
  '/avatars/avatar-1.svg',
  '/avatars/avatar-2.svg',
  '/avatars/avatar-3.svg',
  '/avatars/avatar-4.svg',
  '/avatars/avatar-5.svg',
  '/avatars/avatar-6.svg',
];

export function AvatarSelector({ onSelectAvatar, currentAvatarUrl }: AvatarSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-4 p-4 border rounded-md bg-gray-50">
      {defaultAvatars.map((avatarUrl, index) => (
        <button
          key={index}
          type="button"
          onClick={() => {
            console.log('AvatarSelector: Selected avatar URL:', avatarUrl); // Log URL avatar yang dipilih
            onSelectAvatar(avatarUrl);
          }}
          className={cn(
            "relative w-20 h-20 rounded-full overflow-hidden border-2 transition-all duration-200",
            "flex items-center justify-center bg-white hover:border-blue-700",
            currentAvatarUrl === avatarUrl ? "border-blue-700 ring-2 ring-blue-700" : "border-gray-200"
          )}
        >
          <Image
            src={avatarUrl}
            alt={`Avatar ${index + 1}`}
            fill
            className="object-contain p-2"
            sizes="80px"
          />
        </button>
      ))}
    </div>
  );
}