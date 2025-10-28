"use client";

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuickLinks } from '@/hooks/use-quick-links'; // Import the new hook

export function QuickLinksAdmin() {
  const { quickLinks, loading, error } = useQuickLinks({ onlyActive: true, sortBy: 'order_index' });

  if (loading) return <div className="text-center py-4 text-gray-500">Memuat tautan...</div>;
  if (error) return <div className="text-center py-4 text-red-500">Error: {error}</div>;

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-900">Tautan Cepat</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {quickLinks.length === 0 ? (
            <li className="text-gray-500 text-sm">Tidak ada tautan cepat aktif.</li>
          ) : (
            quickLinks.map((link) => (
              <li key={link.id}>
                <Link href={link.href} className="text-blue-700 hover:underline text-lg font-medium">
                  {link.name}
                </Link>
              </li>
            ))
          )}
        </ul>
      </CardContent>
    </Card>
  );
}