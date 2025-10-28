import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import Image from 'next/image';
import { BookmarkButton } from '@/components/article/BookmarkButton'; // Import BookmarkButton

interface CategoryArticleCardProps {
  id: string;
  imageSrc: string;
  title: string;
  timeAgo: string;
}

export function CategoryArticleCard({ id, imageSrc, title, timeAgo }: CategoryArticleCardProps) {
  return (
    <Card className="overflow-hidden shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
      <Link href={`/article/${id}`} passHref>
        <div className="relative h-40 w-full">
          <Image src={imageSrc} alt={title} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
        </div>
        <CardContent className="p-4">
          <h3 className="text-md font-semibold text-gray-900 leading-snug mb-2 hover:text-blue-700">
            {title}
          </h3>
          <div className="text-xs text-gray-600">
            {timeAgo}
          </div>
        </CardContent>
      </Link>
      <div className="p-2 flex justify-end">
        <BookmarkButton newsId={id} variant="ghost" size="icon" />
      </div>
    </Card>
  );
}