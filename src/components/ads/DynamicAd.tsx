"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { PlayCircle } from 'lucide-react';
import { AdItem } from '@/hooks/use-ads'; // Import AdItem interface

interface DynamicAdProps {
  ad: AdItem;
}

export function DynamicAd({ ad }: DynamicAdProps) {
  const renderContent = () => {
    if (ad.type === 'video_ad' && ad.video_short_url) {
      return (
        <div className="relative w-full h-48 bg-black flex items-center justify-center">
          {/* Placeholder for video thumbnail or iframe */}
          {ad.image_url ? (
            <Image
              src={ad.image_url}
              alt={ad.title}
              fill
              className="rounded-t-lg object-cover opacity-70"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <span className="text-gray-300 text-xs">Video Ad</span>
          )}
          <PlayCircle className="absolute h-12 w-12 text-white opacity-90 hover:opacity-100 transition-opacity cursor-pointer" />
          <div className="absolute bottom-0 left-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-tr-lg">
            VIDEO AD
          </div>
        </div>
      );
    } else {
      return (
        <div className="relative w-full h-48 bg-gray-200 flex items-center justify-center">
          {ad.image_url ? (
            <Image
              src={ad.image_url}
              alt={ad.title}
              fill
              className="rounded-t-lg object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <span className="text-gray-500 text-xs">No Image</span>
          )}
          <div className="absolute bottom-0 left-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-tr-lg">
            ADVERTISEMENT
          </div>
        </div>
      );
    }
  };

  const cardContent = (
    <>
      {renderContent()}
      <CardContent className="p-4">
        <h3 className="text-md font-semibold text-gray-900 leading-snug hover:text-blue-700">
          {ad.title}
        </h3>
        {ad.description && (
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
            {ad.description}
          </p>
        )}
      </CardContent>
    </>
  );

  if (ad.target_url) {
    return (
      <Link href={ad.target_url} target="_blank" rel="noopener noreferrer" className="block">
        <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
          {cardContent}
        </Card>
      </Link>
    );
  }

  return (
    <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
      {cardContent}
    </Card>
  );
}