import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { categorySubcategories } from '@/lib/category-data';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface CategorySidebarProps {
  categorySlug: string;
  activeSubCategory?: string; // Prop ini sekarang akan datang dari URL path
}

export function CategorySidebar({ categorySlug, activeSubCategory }: CategorySidebarProps) {
  const subCategories = categorySubcategories[categorySlug] || [];

  return (
    <div className="w-60 flex-shrink-0 py-6 pr-6">
      <ScrollArea className="h-[calc(100vh-250px)]">
        <ul className="space-y-4">
          {subCategories.map((item) => (
            <li key={item.slug}>
              <Link href={`/${categorySlug}/${item.slug}`} className={cn( // Mengubah href ke rute dinamis
                "block text-lg font-medium text-white hover:text-blue-700 transition-colors",
                activeSubCategory === item.slug && "text-blue-700"
              )}>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
        <ScrollBar />
      </ScrollArea>
    </div>
  );
}