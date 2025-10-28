"use client";

import React from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu, Search } from 'lucide-react';
import { NavigationBar } from './NavigationBar';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
// Removed Toaster import
import { AuthAndThemeActions } from '@/components/header/AuthAndThemeActions'; // Import new component

export function MobileNav() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="md:hidden flex items-center justify-between bg-red-700 py-3 px-4 border-b border-red-800">
      {/* Removed Toaster rendering from here */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="text-white hover:bg-red-800">
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 bg-white p-0">
          <div className="p-4 border-b border-gray-200">
            {/* Logo for mobile menu (inside sheet) */}
            <div className="flex items-center">
              <Link href="/">
                <div className="relative w-[220px] h-[50px]"> {/* Wrapper div for Image */}
                  <Image
                    src="/suarakritisnews-logo-red.png"
                    alt="SuaraKritisNews Logo"
                    fill
                    className="object-contain"
                    sizes="220px"
                  />
                </div>
              </Link>
            </div>
          </div>
          <div className="p-4">
            {/* Search bar in mobile menu */}
            <form onSubmit={handleSearchSubmit} className="relative mb-4">
              <Input
                type="text"
                placeholder="Cari..."
                className="pl-4 pr-10 py-2 rounded-full bg-white border border-gray-300 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 w-full text-gray-900"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button type="submit" variant="ghost" size="icon" className="absolute right-0 top-1/2 -translate-y-1/2 h-full w-10 rounded-full text-gray-600 hover:bg-transparent hover:text-blue-700">
                <Search className="h-5 w-5" />
              </Button>
            </form>
            <NavigationBar isMobileMenu={true} />
            <div className="mt-6 pt-4 border-t border-gray-200 space-y-2">
              {/* Live Button */}
              <Button variant="ghost" className="flex items-center space-x-1 text-gray-700 hover:bg-gray-100 w-full justify-start">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <span className="font-bold text-sm">LIVE</span>
              </Button>
              <AuthAndThemeActions isMobile={true} />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Logo in main mobile header */}
      <div className="flex items-center flex-grow justify-center">
        <Link href="/">
          <div className="relative w-[220px] h-[50px]"> {/* Wrapper div for Image */}
            <Image
              src="/suarakritisnews-logo-red.png"
              alt="SuaraKritisNews Logo"
              fill
              className="object-contain"
              sizes="220px"
            />
          </div>
        </Link>
      </div>

      {/* Placeholder for right side if needed, or just keep it balanced */}
      <div className="w-10"></div>
    </div>
  );
}