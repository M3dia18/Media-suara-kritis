import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import Image from 'next/image';
import { BookmarkButton } from '@/components/article/BookmarkButton'; // Import BookmarkButton

interface IndeksArticleCardProps {
  id: string;
  imageSrc: string;
  title: string;
  category: string;
  timeAgo: string;
}

export function IndeksArticleCard({ id, imageSrc, title, category, timeAgo }: IndeksArticleCardProps) {
  return (
    <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
      <Link href={`/article/${id}`} passHref>
        <div className="relative h-40 w-full">
          <Image src={imageSrc} alt={title} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
        </div>
        <CardContent className="p-4">
          <h3 className="text-md font-semibold text-gray-900 leading-snug mb-2 hover:text-blue-700">
            {title}
          </h3>
          <div className="flex items-center justify-between text-xs text-gray-600">
            <Badge className="bg-gray-200 text-gray-700 px-2 py-0.5 font-medium">
              {category}
            </Badge>
            <span>{timeAgo}</span>
          </div>
        </CardContent>
      </Link>
      <div className="p-2 flex justify-end">
        <BookmarkButton newsId={id} variant="ghost" size="icon" />
      </div>
    </Card>
  );
}