"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAds } from '@/hooks/use-ads';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export function AdInfoDisplay() {
  const { ads, loading, error } = useAds({ limit: 10, sortBy: 'start_date', sortOrder: 'desc' }); // Fetch up to 10 active ads

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Memuat informasi iklan...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  }

  if (ads.length === 0) {
    return <div className="text-center py-8 text-gray-500">Tidak ada iklan aktif yang ditemukan.</div>;
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-900">Info Iklan Aktif</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ads.map((ad) => (
            <Card key={ad.id} className="overflow-hidden shadow-sm">
              {ad.target_url ? (
                <Link href={ad.target_url} target="_blank" rel="noopener noreferrer" className="block">
                  <div className="relative w-full h-48 bg-gray-200 flex items-center justify-center">
                    {ad.image_url ? (
                      <Image
                        src={ad.image_url}
                        alt={ad.title}
                        fill
                        className="rounded-t-lg object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <span className="text-gray-500 text-xs">Tidak ada gambar</span>
                    )}
                    <Badge className="absolute bottom-2 left-2 bg-red-700 text-white px-2 py-0.5 text-xs font-semibold">
                      IKLAN
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-md font-semibold text-gray-900 leading-snug hover:text-blue-700">
                      {ad.title}
                    </h3>
                    {ad.description && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {ad.description}
                      </p>
                    )}
                    <div className="text-xs text-gray-500 mt-2">
                      {ad.start_date && ad.end_date ? (
                        <span>{format(new Date(ad.start_date), 'dd MMM yyyy', { locale: localeId })} - {format(new Date(ad.end_date), 'dd MMM yyyy', { locale: localeId })}</span>
                      ) : (
                        <span>Aktif</span>
                      )}
                    </div>
                  </CardContent>
                </Link>
              ) : (
                <>
                  <div className="relative w-full h-48 bg-gray-200 flex items-center justify-center">
                    {ad.image_url ? (
                      <Image
                        src={ad.image_url}
                        alt={ad.title}
                        fill
                        className="rounded-t-lg object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <span className="text-gray-500 text-xs">Tidak ada gambar</span>
                    )}
                    <Badge className="absolute bottom-2 left-2 bg-red-700 text-white px-2 py-0.5 text-xs font-semibold">
                      IKLAN
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-md font-semibold text-gray-900 leading-snug">
                      {ad.title}
                    </h3>
                    {ad.description && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {ad.description}
                      </p>
                    )}
                    <div className="text-xs text-gray-500 mt-2">
                      {ad.start_date && ad.end_date ? (
                        <span>{format(new Date(ad.start_date), 'dd MMM yyyy', { locale: localeId })} - {format(new Date(ad.end_date), 'dd MMM yyyy', { locale: localeId })}</span>
                      ) : (
                        <span>Aktif</span>
                      )}
                    </div>
                  </CardContent>
                </>
              )}
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}