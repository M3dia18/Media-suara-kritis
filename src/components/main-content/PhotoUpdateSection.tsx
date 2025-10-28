"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePhotos, PhotoItem } from '@/hooks/use-photos'; // Import usePhotos hook
import Image from 'next/image'; // Import Image

interface PhotoCardProps {
  imageSrc: string;
  title: string;
  photoCount: number;
}

const PhotoCard: React.FC<PhotoCardProps> = ({ imageSrc, title, photoCount }) => (
  <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
    <div className="relative h-40 w-full">
      <Image src={imageSrc} alt={title} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
    </div>
    <CardContent className="p-4">
      <h3 className="text-md font-semibold text-gray-900 leading-snug hover:text-blue-700 cursor-pointer">
        {title}
      </h3>
    </CardContent>
  </Card>
);

export function PhotoUpdateSection() {
  const { photos, loading, error } = usePhotos({ limit: 3 });

  if (loading) return <div className="text-center py-4">Memuat foto update...</div>;
  if (error) return <div className="text-center py-4 text-red-500">Error: {error}</div>;
  if (photos.length === 0) return <div className="text-center py-4 text-gray-500">Tidak ada foto update.</div>;

  return (
    <section className="mb-8">
      <h3 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-red-700 pb-2 uppercase">
        FOTO UPDATE
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {photos.map((photo) => (
          <PhotoCard key={photo.id} imageSrc={photo.image_url || "https://via.placeholder.com/400x225/E0E0E0/808080?text=No+Image"} title={photo.title} photoCount={photo.photo_count} />
        ))}
      </div>
      <div className="text-center mt-6">
        <Button variant="outline" className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-6 py-2 rounded-md">
          + Selengkapnya
        </Button>
      </div>
    </section>
  );
}