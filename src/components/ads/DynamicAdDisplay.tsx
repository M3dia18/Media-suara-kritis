"use client";

import React from 'react';
import { useAds } from '@/hooks/use-ads';
import { Card } from '@/components/ui/card';
import { DynamicAd } from './DynamicAd'; // Import the new DynamicAd component

interface DynamicAdDisplayProps {
  type: 'banner' | 'sponsored_marquee' | 'top_banner' | 'video_ad'; // Now requires a type
  limit?: number;
  categorySlug?: string; // Added categorySlug
  subcategorySlug?: string; // Added subcategorySlug
}

export function DynamicAdDisplay({ type, limit, categorySlug, subcategorySlug }: DynamicAdDisplayProps) {
  const { ads, loading, error } = useAds({ limit, type, categorySlug, subcategorySlug }); // Pass the type to useAds

  if (loading) {
    return (
      <div className="bg-gray-100 h-96 flex items-center justify-center text-gray-500 text-sm mb-6 rounded-lg border shadow-sm">
        Memuat Iklan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 h-96 flex items-center justify-center text-red-700 text-sm mb-6 rounded-lg border shadow-sm">
        Error: {error}
      </div>
    );
  }

  if (ads.length === 0) {
    return (
      <div className="bg-gray-100 h-96 flex items-center justify-center text-gray-500 text-sm mb-6 rounded-lg border shadow-sm">
        ADVERTISEMENT {type.toUpperCase().replace('_', ' ')}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {ads.map((ad) => (
        <DynamicAd key={ad.id} ad={ad} />
      ))}
    </div>
  );
}