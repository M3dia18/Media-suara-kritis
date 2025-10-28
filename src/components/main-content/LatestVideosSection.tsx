"use client";

import React from 'react';
import { VideoCard } from '@/components/main-content/VideoCard';
import { useVideos, VideoItem } from '@/hooks/use-videos'; // Import useVideos hook
import Image from 'next/image'; // Import Image

export function LatestVideosSection() {
  const { videos, loading, error } = useVideos({ limit: 4 });

  if (loading) return <div className="text-center py-4">Memuat video terbaru...</div>;
  if (error) return <div className="text-center py-4 text-red-500">Error: {error}</div>;
  if (videos.length === 0) return <div className="text-center py-4 text-gray-500">Tidak ada video terbaru.</div>;

  return (
    <section className="container mx-auto px-8 py-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Video Terbaru</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {videos.map((video) => (
          <VideoCard key={video.id} imageSrc={video.image_url || "https://via.placeholder.com/400x225/E0E0E0/808080?text=No+Image"} title={video.title} duration={video.duration || "00:00"} />
        ))}
      </div>
    </section>
  );
}