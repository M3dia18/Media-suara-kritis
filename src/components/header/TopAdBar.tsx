"use client";

import React from 'react';
import Link from 'next/link';
import { useAds } from '@/hooks/use-ads'; // Import useAds hook

export function TopAdBar() {
  const { ads, loading, error } = useAds({ type: 'top_banner', limit: 1 }); // Fetch one top banner ad

  if (loading) {
    return (
      <div className="bg-gray-100 text-center text-xs py-1 text-gray-600 uppercase tracking-wider animate-pulse">
        Memuat Iklan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 text-center text-xs py-1 text-red-700 uppercase tracking-wider">
        Error: {error}
      </div>
    );
  }

  if (ads.length === 0) {
    return (
      <div className="bg-gray-100 text-center text-xs py-1 text-gray-600 uppercase tracking-wider">
        ADVERTISEMENT
      </div>
    );
  }

  const topAd = ads[0];

  return (
    <div className="bg-gray-100 text-center text-xs py-1 text-gray-600 uppercase tracking-wider">
      {topAd.target_url ? (
        <Link href={topAd.target_url} target="_blank" rel="noopener noreferrer" className="block hover:underline">
          {topAd.title}
        </Link>
      ) : (
        <span>{topAd.title}</span>
      )}
    </div>
  );
}