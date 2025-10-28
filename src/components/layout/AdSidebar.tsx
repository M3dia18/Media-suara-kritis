"use client"; // Make AdSidebar a client component

import React from 'react';
import { DynamicAdDisplay } from '@/components/ads/DynamicAdDisplay';
import { useParams } from 'next/navigation'; // Import useParams

interface AdSidebarProps {
  position: 'left' | 'right';
}

export function AdSidebar({ position }: AdSidebarProps) {
  const params = useParams();
  const categorySlug = params.category as string | undefined;
  const subcategorySlug = params.subcategory as string | undefined;

  return (
    <div className="w-60 flex-shrink-0 py-6 px-4 hidden lg:block">
      {/* Dynamic Ad Units */}
      <DynamicAdDisplay
        type="banner"
        limit={4}
        categorySlug={categorySlug} // Pass categorySlug
        subcategorySlug={subcategorySlug} // Pass subcategorySlug
      />
    </div>
  );
}