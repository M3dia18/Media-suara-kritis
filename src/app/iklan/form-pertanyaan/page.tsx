"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import React from "react";
import { AdInquiryForm } from "@/components/ads/AdInquiryForm";
import { Toaster } from "sonner";

export default function AdInquiryPage() {
  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Toaster richColors />
      <Header />
      <main className="flex-grow container mx-auto px-8 py-8 bg-main-content-bg">
        <article className="bg-white p-8 rounded-lg shadow-md prose prose-lg max-w-none">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Formulir Pertanyaan Iklan</h1>
          <p className="text-lg text-gray-700 mb-6">
            Untuk konsultasi tentang pemasangan banner di SuaraKritisNews, silakan hubungi kami melalui formulir di bawah ini.
          </p>
          <AdInquiryForm />
        </article>
      </main>
      <Footer />
    </div>
  );
}