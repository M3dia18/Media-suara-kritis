import React from 'react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import Image from 'next/image';
import { BookmarkButton } from '@/components/article/BookmarkButton'; // Import BookmarkButton

interface MainArticleCardProps {
  id: string;
  imageSrc: string;
  category: string;
  title: string;
  date: string;
  author: string;
  description: string;
}

export function MainArticleCard({ id, imageSrc, category, title, date, author, description }: MainArticleCardProps) {
  return (
    <div className="relative bg-white rounded-lg overflow-hidden shadow-sm">
      <Link href={`/article/${id}`} passHref>
        <div className="relative h-80 w-full cursor-pointer">
          <Image src={imageSrc} alt={title} fill className="object-cover" sizes="100vw" />
          <Badge className="absolute bottom-4 left-4 bg-blue-700 text-white px-3 py-1 text-sm font-semibold">
            {category}
          </Badge>
        </div>
        <div className="p-6 cursor-pointer">
          <h2 className="text-2xl font-bold text-gray-900 leading-tight mb-3 hover:text-blue-700">
            {title}
          </h2>
          <div className="text-sm text-gray-600 mb-4">
            <span className="font-medium">{author}</span> - <span>{date}</span>
          </div>
          <p className="text-gray-700 leading-relaxed">
            {description}
          </p>
        </div>
      </Link>
      <div className="absolute top-4 right-4">
        <BookmarkButton newsId={id} variant="secondary" size="icon" className="bg-white/80 hover:bg-white" />
      </div>
    </div>
  );
}