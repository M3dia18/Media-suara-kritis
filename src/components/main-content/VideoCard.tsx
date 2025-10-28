import React from 'react';
import { PlayCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image'; // Import Image

interface VideoCardProps {
  imageSrc: string;
  title: string;
  duration: string;
}

export function VideoCard({ imageSrc, title, duration }: VideoCardProps) {
  return (
    <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="relative h-40 w-full">
        <Image src={imageSrc} alt={title} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw" />
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40">
          <PlayCircle className="h-10 w-10 text-white opacity-80 hover:opacity-100 transition-opacity cursor-pointer" />
        </div>
        <span className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
          {duration}
        </span>
      </div>
      <CardContent className="p-4">
        <h3 className="text-md font-semibold text-gray-900 leading-snug hover:text-red-600 cursor-pointer">
          {title}
        </h3>
      </CardContent>
    </Card>
  );
}