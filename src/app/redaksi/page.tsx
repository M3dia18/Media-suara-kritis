"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import React from "react";
import { useRedaksi } from '@/hooks/use-redaksi'; // Import useRedaksi hook

export default function RedaksiPage() {
  const { redaksiSections, loading, error } = useRedaksi({ onlyActive: true, sortBy: 'order_index' });

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow container mx-auto px-8 py-8 bg-main-content-bg">
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <p>Memuat informasi 'Redaksi'...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow container mx-auto px-8 py-8 bg-main-content-bg">
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-red-500">
            <p>Error: {error}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow container mx-auto px-8 py-8 bg-main-content-bg">
        <article className="bg-white p-8 rounded-lg shadow-md prose prose-lg max-w-none">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Redaksi</h1>
          {redaksiSections.length === 0 ? (
            <p className="text-gray-500 text-center">Tidak ada informasi 'Redaksi' yang tersedia.</p>
          ) : (
            redaksiSections.map((section) => (
              <div key={section.id} className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-3">{section.title}</h2>
                <div dangerouslySetInnerHTML={{ __html: section.content }} />
              </div>
            ))
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
}