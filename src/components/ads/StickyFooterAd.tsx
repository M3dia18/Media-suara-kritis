"use client";

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useAds } from '@/hooks/use-ads';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const LOCAL_STORAGE_KEY = 'sticky-footer-ad-dismissed';
const DISMISS_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export function StickyFooterAd() {
  const { ads, loading, error } = useAds({ type: 'sticky_footer_ad', limit: 1 });
  const [isVisible, setIsVisible] = useState(false);
  const [hasBeenDismissed, setHasBeenDismissed] = useState(false);

  useEffect(() => {
    const dismissedUntil = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (dismissedUntil && new Date().getTime() < parseInt(dismissedUntil, 10)) {
      setHasBeenDismissed(true);
    } else {
      setHasBeenDismissed(false);
      localStorage.removeItem(LOCAL_STORAGE_KEY); // Clear expired dismissal
    }
  }, []);

  useEffect(() => {
    if (!loading && !error && ads.length > 0 && !hasBeenDismissed) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [ads, loading, error, hasBeenDismissed]);

  const handleDismiss = () => {
    setIsVisible(false);
    setHasBeenDismissed(true);
    const dismissUntil = new Date().getTime() + DISMISS_DURATION_MS;
    localStorage.setItem(LOCAL_STORAGE_KEY, dismissUntil.toString());
  };

  if (loading || error || !isVisible || ads.length === 0) {
    return null;
  }

  const ad = ads[0];

  const adContent = (
    <div className="relative w-full h-full flex items-center justify-center">
      {ad.image_url ? (
        <Image
          src={ad.image_url}
          alt={ad.title}
          fill
          className="object-cover"
          sizes="100vw"
          priority={true}
        />
      ) : (
        <span className="text-gray-500 text-xs">{ad.title || 'ADVERTISEMENT'}</span>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent flex items-end p-4 text-white">
        <h3 className="text-lg font-semibold leading-tight">
          {ad.title}
        </h3>
      </div>
    </div>
  );

  return (
    <div className={cn(
      "fixed bottom-0 left-0 right-0 z-50 bg-gray-900 text-white shadow-lg transition-transform duration-300 ease-out",
      "h-20 md:h-24", // Responsive height
      isVisible ? "translate-y-0" : "translate-y-full"
    )}>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-1 right-1 z-10 text-white hover:bg-gray-700 rounded-full"
        onClick={handleDismiss}
      >
        <X className="h-5 w-5" />
      </Button>
      {ad.target_url ? (
        <Link href={ad.target_url} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
          {adContent}
        </Link>
      ) : (
        <div className="w-full h-full">
          {adContent}
        </div>
      )}
    </div>
  );
}