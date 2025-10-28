"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { PlayCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { PopularNewsSection } from '@/components/main-content/PopularNewsSection';
import { useNews } from '@/hooks/use-news';
import { usePopularTags } from '@/hooks/use-popular-tags'; // Import usePopularTags hook

interface NewsItemProps {
  id: string;
  title: string;
  date: string;
}

const NewsItem: React.FC<NewsItemProps> = ({ id, title, date }) => (
  <div className="flex items-start space-x-3 py-3 border-b last:border-b-0 border-gray-200">
    <div className="flex flex-col">
      <Link href={`/article/${id}`} className="text-sm text-gray-800 hover:text-blue-700 leading-snug">
        {title}
      </Link>
      <span className="text-xs text-gray-500 mt-1">{date}</span>
    </div>
  </div>
);

export function RightSidebarContent() {
  const today = new Date();
  const formattedDate = format(today, "dd MMMM yyyy", { locale: localeId });

  // Fetch popular tags dynamically
  const { popularTags, loading: loadingTags, error: errorTags } = usePopularTags({ limit: 5 }); // Fetch top 5 popular tags

  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-4">
      {/* BTV Hari Ini - Removed */}
      {/* <h3 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-red-700 pb-2">
        BTV HARI INI {formattedDate}
      </h3>
      <div className="space-y-3 mb-6 text-gray-700 text-sm">
        <div className="flex items-center">
          <PlayCircle className="h-4 w-4 mr-2 text-red-700" />
          <span>00:00 - 00:00 WIB JUDUL PROGRAM SIARAN</span>
        </div>
        <div className="flex items-center">
          <PlayCircle className="h-4 w-4 mr-2 text-red-700" />
          <span>00:30 - 01:27 WIB BERITA VIRAL</span>
        </div>
        <div className="flex items-center">
          <PlayCircle className="h-4 w-4 mr-2 text-red-700" />
          <span>01:27 - 01:30 WIB TANAH AIRKU</span>
        </div>
        <div className="flex items-center font-bold">
          <PlayCircle className="h-4 w-4 mr-2 text-red-700" />
          <span>01:30 - 02:30 WIB BERITA SATU SORE "RECORDED"</span>
        </div>
      </div>
      <Button className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-2 rounded-md mb-6">
        SAKSIKAN LIVE TV
      </Button> */}

      {/* Tag Terpopuler (Dynamic) */}
      <h3 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-red-700 pb-2">
        TAG TERPOPULER
      </h3>
      <div className="flex flex-wrap gap-2 mb-6">
        {loadingTags ? (
          <p className="text-gray-500 text-sm">Memuat tag...</p>
        ) : errorTags ? (
          <p className="text-red-500 text-sm">Error memuat tag.</p>
        ) : popularTags.length === 0 ? (
          <p className="text-gray-500 text-sm">Tidak ada tag terpopuler.</p>
        ) : (
          popularTags.map((tagItem, index) => (
            <Link key={index} href={`/tags/${encodeURIComponent(tagItem.tag)}`} passHref>
              <Button variant="outline" className="rounded-full text-sm px-3 py-1 h-auto border-gray-300 text-gray-700 hover:bg-gray-100">
                {tagItem.tag}
              </Button>
            </Link>
          ))
        )}
      </div>

      {/* Artikel Terpopuler (menggunakan PopularNewsSection) */}
      <PopularNewsSection />
    </div>
  );
}