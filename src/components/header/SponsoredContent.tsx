"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAds } from '@/hooks/use-ads'; // Import useAds hook

interface SponsoredItemProps {
  imageSrc: string;
  title: string;
  source: string;
  targetUrl?: string; // Add targetUrl for linking
}

const SponsoredItem: React.FC<SponsoredItemProps> = ({ imageSrc, title, source, targetUrl }) => (
  <div className="flex items-start space-x-2 flex-shrink-0 w-60">
    <div className="relative w-24 h-16">
      <Image src={imageSrc} alt={title} fill className="object-cover" sizes="96px" unoptimized={true} />
    </div>
    <div className="flex flex-col">
      <Link href={targetUrl || '#'} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-700 hover:underline leading-tight">
        {title}
      </Link>
      <span className="text-xs text-gray-500 mt-1">{source}</span>
    </div>
  </div>
);

export function SponsoredContent() {
  const { ads, loading, error } = useAds({ type: 'sponsored_marquee', limit: 5 }); // Fetch sponsored marquee ads

  if (loading) {
    return (
      <div className="bg-white py-4 px-8 border-b border-gray-200 flex items-center justify-center text-gray-500 text-sm">
        Memuat konten sponsor...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 py-4 px-8 border-b border-gray-200 flex items-center justify-center text-red-700 text-sm">
        Error: {error}
      </div>
    );
  }

  if (ads.length === 0) {
    return (
      <div className="bg-white py-4 px-8 border-b border-gray-200 flex items-center justify-center text-gray-500 text-sm">
        Tidak ada konten sponsor.
      </div>
    );
  }

  // Map fetched ads to SponsoredItemProps
  const sponsoredItems = ads.map(ad => ({
    imageSrc: ad.image_url || "https://via.placeholder.com/100x70/E0E0E0/808080?text=Sponsored",
    title: ad.title,
    source: ad.description || "Sponsored Content", // Use description as source or default
    targetUrl: ad.target_url || undefined,
  }));

  // Combine items with a static MGID logo for marquee effect
  const marqueeContent = (
    <>
      {sponsoredItems.map((item, index) => (
        <SponsoredItem key={item.title + index} {...item} />
      ))}
      <div className="relative w-[60px] h-[30px] ml-4 flex-shrink-0">
        <Image src="https://via.placeholder.com/60x30/E0E0E0/808080?text=MGID" alt="MGID" fill className="object-contain" sizes="60px" unoptimized={true} />
      </div>
    </>
  );

  return (
    <div className="bg-white py-4 px-8 border-b border-gray-200 flex items-center overflow-hidden relative">
      <div className="flex-grow whitespace-nowrap relative z-10">
        <div className="inline-flex animate-marquee gap-x-8">
          {marqueeContent}
          {marqueeContent}
        </div>
      </div>
      <div className="absolute inset-y-0 right-0 w-64 bg-gradient-to-l from-white to-transparent pointer-events-none z-20"></div>
    </div>
  );
}