"use client"; // Menjadikan komponen ini client component untuk menggunakan navigator.share()

import React from 'react';
import { Facebook, Instagram, Youtube, Share2, X } from 'lucide-react'; // Menambahkan X dan menghapus TikTokIcon
import Link from 'next/link';
import Image from 'next/image';
import { useQuickLinks } from '@/hooks/use-quick-links'; // Import useQuickLinks hook

export function Footer() {
  const { quickLinks, loading, error } = useQuickLinks({ onlyActive: true, sortBy: 'order_index' });

  const handleShare = async (event: React.MouseEvent) => {
    event.preventDefault(); // Mencegah navigasi default
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          text: 'Lihat berita menarik ini!',
          url: window.location.href,
        });
        console.log('Konten berhasil dibagikan');
      } catch (error) {
        console.error('Gagal membagikan:', error);
      }
    } else {
      // Fallback jika navigator.share tidak didukung
      alert('Fungsionalitas berbagi tidak didukung di browser ini.');
    }
  };

  const socialLinks = [
    { name: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
    { name: 'X', icon: X, href: 'https://x.com' }, // Menggunakan ikon X dan tautan yang benar
    { name: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
    { name: 'Youtube', icon: Youtube, href: 'https://youtube.com' },
    { name: 'Bagikan', icon: Share2, href: '#', onClick: handleShare },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 py-10 px-8 mt-12">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Logo and Description */}
        <div className="col-span-1">
          <div className="flex items-center mb-4">
            <div className="relative w-[220px] h-[50px]"> {/* Wrapper div for Image */}
              <Image
                src="/suarakritisnews-logo-red.png"
                alt="SuaraKritisNews Logo"
                fill
                className="object-contain"
                sizes="220px"
              />
            </div>
          </div>
          <p className="text-sm leading-relaxed">
            SuaraKritisNews adalah portal berita terkemuka yang menyajikan informasi terkini dan terpercaya dari Indonesia dan seluruh dunia.
          </p>
        </div>

        {/* Quick Links */}
        <div className="col-span-1">
          <h4 className="text-lg font-semibold text-white mb-4">INFORMASI</h4> {/* Changed from Tautan Cepat to INFORMASI */}
          <ul className="space-y-2">
            {loading ? (
              <li><span className="text-sm text-gray-500">Memuat tautan...</span></li>
            ) : error ? (
              <li><span className="text-sm text-red-500">Error memuat tautan.</span></li>
            ) : quickLinks.length === 0 ? (
              <li><span className="text-sm text-gray-500">Tidak ada informasi.</span></li>
            ) : (
              quickLinks.map((link) => (
                <li key={link.id}>
                  <Link href={link.href} className="text-sm hover:text-blue-700 transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))
            )}
            <li>
              <Link href="/iklan/form-pertanyaan" className="text-sm hover:text-blue-700 transition-colors">
                Formulir Pertanyaan Iklan
              </Link>
            </li>
            <li>
              <Link href="/kontak-kami" className="text-sm hover:text-blue-700 transition-colors">
                Kontak Kami
              </Link>
            </li>
          </ul>
        </div>

        {/* Categories (Static for now, could be dynamic later) */}
        <div className="col-span-1">
          <h4 className="text-lg font-semibold text-white mb-4">Kategori</h4>
          <ul className="space-y-2">
            <li><Link href="/nasional" className="text-sm hover:text-blue-700 transition-colors">Nasional</Link></li>
            <li><Link href="/ekonomi" className="text-sm hover:text-blue-700 transition-colors">Ekonomi</Link></li>
            <li><Link href="/internasional" className="text-sm hover:text-blue-700 transition-colors">Internasional</Link></li>
            <li><Link href="/sport" className="text-sm hover:text-blue-700 transition-colors">Sport</Link></li>
            <li><Link href="/lifestyle" className="text-sm hover:text-blue-700 transition-colors">Lifestyle</Link></li>
            <li><Link href="/ototekno" className="text-sm hover:text-blue-700 transition-colors">Ototekno</Link></li>
            <li><Link href="/multimedia" className="text-sm hover:text-blue-700 transition-colors">Multimedia</Link></li>
            <li><Link href="/indeks" className="text-sm hover:text-blue-700 transition-colors">Indeks</Link></li>
            {/* Removed Kontak Kami link */}
          </ul>
        </div>

        {/* Social Media */}
        <div className="col-span-1">
          <h4 className="text-lg font-semibold text-white mb-4">Ikuti Kami</h4>
          <div className="flex space-x-3">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                onClick={social.onClick}
                target={social.name !== 'Bagikan' ? "_blank" : undefined}
                rel={social.name !== 'Bagikan' ? "noopener noreferrer" : undefined}
                className="flex items-center justify-center w-10 h-10 bg-gray-700 rounded-full hover:bg-blue-700 transition-colors"
              >
                <social.icon size={20} className="text-white" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} SuaraKritisNews. All rights reserved.
      </div>
    </footer>
  );
}