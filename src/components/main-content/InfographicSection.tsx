"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useInfographics, InfographicItem } from '@/hooks/use-infographics'; // Import useInfographics hook
import Image from 'next/image'; // Import Image

interface InfographicCardProps {
  imageSrc: string;
  title: string;
}

const InfographicCard: React.FC<InfographicCardProps> = ({ imageSrc, title }) => (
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

export function InfographicSection() {
  const { infographics, loading, error } = useInfographics({ limit: 3 });

  if (loading) return <div className="text-center py-4">Memuat infografik...</div>;
  if (error) return <div className="text-center py-4 text-red-500">Error: {error}</div>;
  if (infographics.length === 0) return <div className="text-center py-4 text-gray-500">Tidak ada infografik.</div>;

  return (
    <section className="mb-8">
      <h3 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-red-700 pb-2 uppercase">
        INFOGRAFIK
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {infographics.map((info) => (
          <InfographicCard key={info.id} imageSrc={info.image_url || "https://via.placeholder.com/400x225/E0E0E0/808080?text=No+Image"} title={info.title} />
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