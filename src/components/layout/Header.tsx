"use client"; // Make Header a client component to use useIsMobile

import React from 'react';
import { TopAdBar } from '@/components/header/TopAdBar';
import { SponsoredContent } from '@/components/header/SponsoredContent';
import { MainNavbar } from '@/components/header/MainNavbar';
import { NavigationBar } from '@/components/header/NavigationBar';
import { HeadlineTicker } from '@/components/header/HeadlineTicker';
import { MobileNav } from '@/components/header/MobileNav'; // Import MobileNav
import { useIsMobile } from '@/hooks/use-mobile'; // Import useIsMobile

export function Header() {
  const isMobile = useIsMobile();

  return (
    <header>
      <TopAdBar />
      <SponsoredContent />
      {isMobile ? (
        <MobileNav />
      ) : (
        <>
          <MainNavbar />
          <NavigationBar />
        </>
      )}
      <HeadlineTicker />
    </header>
  );
}