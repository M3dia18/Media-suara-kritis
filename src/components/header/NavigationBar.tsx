"use client"; // Make this a client component to use useAuth

import React from 'react';
import { Home } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth'; // Import useAuth hook
import { categorySubcategories } from '@/lib/category-data'; // Import categorySubcategories
import { usePathname } from 'next/navigation'; // Import usePathname

interface NavigationBarProps {
  isMobileMenu?: boolean; // New prop
}

export function NavigationBar({ isMobileMenu = false }: NavigationBarProps) {
  const { user, profile, loading } = useAuth(); // Gunakan hook useAuth
  const pathname = usePathname(); // Dapatkan pathname saat ini

  // Generate navItems dynamically from categorySubcategories keys
  const baseNavItems = Object.keys(categorySubcategories).map(slug => ({
    name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '), // Format slug to readable name
    href: `/${slug}`, // Link to the main category page
  }));

  let navItems = [...baseNavItems];

  // Tambahkan tautan Admin hanya jika pengguna adalah admin dan tidak sedang memuat
  if (!loading && user && profile?.role === 'admin') {
    navItems.push({ name: 'Admin', href: '/admin' });
  }

  return (
    <nav className={cn(
      "bg-white text-gray-900 py-3 px-8 border-b border-gray-200", // Mengubah bg-gray-50 menjadi bg-white
      isMobileMenu ? "block px-4 py-6" : "hidden md:block" // Hide on mobile, show on desktop
    )}>
      <ul className={cn(
        "flex items-center", // Menghapus space-x-6
        isMobileMenu && "flex-col items-start space-x-0 space-y-4" // Vertical list for mobile
      )}>
        <li>
          <Link href="/" className={cn(
            "flex items-center px-6 py-2 rounded-md",
            !isMobileMenu && "border-r border-gray-200", // Tambahkan border kanan untuk desktop
            isMobileMenu && "w-full",
            pathname === "/"
              ? "bg-blue-700 text-white hover:bg-blue-800" // Active state for Beranda
              : "text-gray-900 hover:bg-gray-100 hover:text-blue-700" // Default/hover state
          )}>
            <Home className="h-5 w-5" />
            <span className={cn("ml-2", !isMobileMenu && "hidden sm:inline")}>Beranda</span> {/* Always show "Beranda" on desktop, hide on small mobile */}
          </Link>
        </li>
        {navItems.map((item, index) => {
          // Tentukan apakah tautan ini aktif. Gunakan startsWith untuk kategori dan subkategori.
          const isActive = pathname.startsWith(item.href) && (pathname.length === item.href.length || pathname.charAt(item.href.length) === '/');
          return (
            <li key={item.name} className={cn(isMobileMenu && "w-full")}>
              <Link href={item.href} className={cn(
                "text-sm font-medium px-6 py-2 rounded-md", // Padding konsisten
                !isMobileMenu && index < navItems.length - 1 && "border-r border-gray-200", // Tambahkan border kanan kecuali item terakhir di desktop
                isMobileMenu && "block w-full text-lg py-3 border-r-0", // Larger text and full width for mobile, no border
                isActive
                  ? "bg-blue-700 text-white hover:bg-blue-800" // Active state
                  : "text-gray-900 hover:bg-gray-100 hover:text-blue-700" // Default/hover state
              )}>
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}