"use client";

import React from 'react';
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DaftarDucDialogContent } from '@/components/auth/DaftarDucDialogContent';

export default function DaftarDucPage() {
  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
        <div className="w-full max-w-md bg-white p-0 rounded-lg shadow-md">
          <DaftarDucDialogContent />
        </div>
      </main>
      <Footer />
    </div>
  );
}