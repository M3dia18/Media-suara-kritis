import React from 'react';
import { FileText } from 'lucide-react';

export function HeadlineTicker() {
  const headlines = [
    "Kereta Purwojaya Anjlok, Commuter Line Terkena Imbas!",
    "Fadli Zon: Kita Ingin Dangdut Mendunia seperti Bollywood dan K-pop",
    "Ini Susunan Pemain Timnas Indonesia vs Vietnam di Kualifikasi Piala Dunia 2026",
  ];

  return (
    <div className="bg-red-800 text-white py-2 px-8 flex items-center overflow-hidden"> {/* Mengubah latar belakang menjadi merah gelap */}
      {/* Kontainer teks berita yang bergerak, tanpa label HEADLINE */}
      <div className="flex-grow whitespace-nowrap">
        <div className="inline-flex animate-marquee gap-x-12">
          {headlines.map((headline, index) => (
            <span key={index} className="flex items-center text-sm">
              <FileText className="h-4 w-4 mr-2 text-white" /> {/* Mengubah warna ikon menjadi putih */}
              {headline}
            </span>
          ))}
          {/* Duplikasi untuk efek putaran mulus */}
          {headlines.map((headline, index) => (
            <span key={`dup-${index}`} className="flex items-center text-sm">
              <FileText className="h-4 w-4 mr-2 text-white" /> {/* Mengubah warna ikon menjadi putih */}
              {headline}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}