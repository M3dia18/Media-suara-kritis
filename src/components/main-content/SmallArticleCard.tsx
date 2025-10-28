import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import Image from 'next/image';
import { BookmarkButton } from '@/components/article/BookmarkButton'; // Import BookmarkButton

interface SmallArticleCardProps {
  id: string;
  imageSrc: string;
  category: string;
  title: string;
  date: string;
  author?: string;
}

export function SmallArticleCard({ id, imageSrc, category, title, date, author }: SmallArticleCardProps) {
  return (
    <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
      <Link href={`/article/${id}`} passHref>
        <div className="relative h-40 w-full cursor-pointer">
          <Image src={imageSrc} alt={title} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
          <Badge className="absolute bottom-2 left-2 bg-blue-700 text-white px-2 py-0.5 text-xs font-semibold">
            {category}
          </Badge>
        </div>
        <CardContent className="p-4 cursor-pointer">
          <h3 className="text-md font-semibold text-gray-900 leading-snug mb-2 hover:text-blue-700">
            {title}
          </h3>
          <div className="text-xs text-gray-600">
            <span className="font-medium">{author}</span> - <span>{date}</span>
          </div>
        </CardContent>
      </Link>
      <div className="p-2 flex justify-end">
        <BookmarkButton newsId={id} variant="ghost" size="icon" />
      </div>
    </Card>
  );
}