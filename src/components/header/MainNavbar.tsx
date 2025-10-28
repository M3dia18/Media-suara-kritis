import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
// Removed Toaster import
import { AuthAndThemeActions } from '@/components/header/AuthAndThemeActions'; // Import new component

export function MainNavbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="bg-red-700 py-4 px-8 flex items-center justify-between border-b border-red-800">
      {/* Removed Toaster rendering from here */}
      {/* Logo */}
      <div className="flex items-center flex-shrink-0">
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

      {/* Search Bar and Live Button (Centered) */}
      <div className="hidden md:flex flex-grow justify-center items-center">
        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
          <Input
            type="text"
            placeholder="Masukkan kata pencarian"
            className="pl-4 pr-10 py-2 rounded-full bg-white border border-gray-300 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 w-full text-gray-900"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button type="submit" variant="ghost" size="icon" className="absolute right-0 top-1/2 -translate-y-1/2 h-full w-10 rounded-full text-gray-600 hover:bg-transparent hover:text-blue-700">
            <Search className="h-5 w-5" />
          </Button>
        </form>
        {/* Live Button */}
        <Button variant="ghost" className="flex items-center space-x-2 text-white hover:bg-red-800 px-3 py-2 rounded-full border border-white ml-4">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="font-bold text-sm">LIVE</span>
        </Button>
      </div>

      {/* Auth and Theme Actions */}
      <div className="hidden md:flex items-center flex-shrink-0">
        <AuthAndThemeActions isMobile={false} />
      </div>
    </div>
  );
}