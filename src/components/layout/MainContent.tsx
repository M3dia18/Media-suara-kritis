import React from 'react';
import { FeaturedNewsSection } from '@/components/main-content/FeaturedNewsSection';
import { ArticleListSection } from '@/components/main-content/ArticleListSection';
import { LatestVideosSection } from '@/components/main-content/LatestVideosSection';
import { RightSidebarContent } from '@/components/layout/RightSidebarContent';
import { InfographicSection } from '@/components/main-content/InfographicSection';
import { PhotoUpdateSection } from '@/components/main-content/PhotoUpdateSection';
import { ArticlesBelowFeaturedFetcher } from '@/components/main-content/ArticlesBelowFeaturedFetcher';
import { BeritaTerkiniFetcher } from '@/components/main-content/BeritaTerkiniFetcher';
import { RekomendasiFetcher } from '@/components/main-content/RekomendasiFetcher';
import { TimnasNewsFetcher } from '@/components/main-content/TimnasNewsFetcher';
import { HotIsuNusantaraFetcher } from '@/components/main-content/HotIsuNusantaraFetcher';
import { BNetworkNewsFetcher } from '@/components/main-content/BNetworkNewsFetcher';
import { OpiniNewsFetcher } from '@/components/main-content/OpiniNewsFetcher';
import { DynamicAdDisplay } from '@/components/ads/DynamicAdDisplay'; // Import DynamicAdDisplay

export function MainContent() {
  return (
    <div className="container mx-auto px-8 py-8">
      <FeaturedNewsSection />

      {/* Bagian baru untuk tiga artikel di bawah artikel unggulan utama */}
      <ArticlesBelowFeaturedFetcher />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Kolom Kiri untuk Bagian Artikel */}
        <div className="lg:col-span-2">
          <BeritaTerkiniFetcher />
          <RekomendasiFetcher />
          <TimnasNewsFetcher />
          <HotIsuNusantaraFetcher />
          <BNetworkNewsFetcher />
          
          {/* Bagian Iklan Video Baru */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-red-700 pb-2 uppercase">
              IKLAN VIDEO
            </h3>
            <DynamicAdDisplay type="video_ad" limit={1} /> {/* Menampilkan satu iklan video */}
          </section>

          <InfographicSection />
          <PhotoUpdateSection />
          <LatestVideosSection />
          <OpiniNewsFetcher />
        </div>

        {/* Konten Sidebar Kanan */}
        <div className="lg:col-span-1">
          <RightSidebarContent />
        </div>
      </div>
    </div>
  );
}