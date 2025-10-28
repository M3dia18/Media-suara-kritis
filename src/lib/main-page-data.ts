// src/lib/main-page-data.ts

interface ArticleItem {
  id: string; // Add id for linking
  imageSrc: string;
  category: string;
  title: string;
  date: string;
  author?: string;
}

// Data artikel ini akan diambil dari Supabase secara real-time
export const featuredCarouselArticles: ArticleItem[] = [];
export const purbayaEffectArticles: ArticleItem[] = [];
export const articlesBelowFeatured: ArticleItem[] = [];
export const beritaTerkiniArticles: ArticleItem[] = [];
export const rekomendasiArticles: ArticleItem[] = [];
export const timnasArticles: ArticleItem[] = [];
export const hotIsuNusantaraArticles: ArticleItem[] = [];
export const bNetworkArticles: ArticleItem[] = [];
export const opiniArticles: ArticleItem[] = [];


// Data ini sekarang diambil melalui hooks Supabase, jadi tidak perlu lagi data dummy di sini.
// export const infographics: InfographicItem[] = [];
// export const photos: PhotoItem[] = [];
// export const videos: VideoItem[] = [];