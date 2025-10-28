"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import React from "react";

export default function KarirPage() {
  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow container mx-auto px-8 py-8 bg-main-content-bg">
        <article className="bg-white p-8 rounded-lg shadow-md prose prose-lg max-w-none">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Karir</h1>
          <p>Bergabunglah dengan tim SuaraKritisNews dan jadilah bagian dari jurnalisme yang berdampak! Kami mencari individu-individu berbakat dan bersemangat yang memiliki dedikasi tinggi terhadap kebenaran dan inovasi di dunia media.</p>
          <p>Di SuaraKritisNews, Anda akan menemukan lingkungan kerja yang dinamis, kolaboratif, dan penuh tantangan. Kami percaya pada pengembangan profesional dan memberikan kesempatan bagi setiap anggota tim untuk tumbuh dan berkontribusi secara maksimal.</p>
          <h2>Posisi yang Tersedia</h2>
          <h3>1. Jurnalis / Reporter</h3>
          <ul>
            <li>Melakukan peliputan berita, wawancara, dan penulisan artikel.</li>
            <li>Mampu bekerja di bawah tekanan dan memenuhi tenggat waktu.</li>
            <li>Memiliki kemampuan riset dan analisis yang kuat.</li>
            <li>Diutamakan memiliki pengalaman di bidang jurnalisme.</li>
          </ul>
          <h3>2. Editor Konten Digital</h3>
          <ul>
            <li>Mengedit dan mengkurasi konten berita untuk platform digital.</li>
            <li>Memastikan akurasi, gaya bahasa, dan kepatuhan terhadap pedoman media siber.</li>
            <li>Memiliki pemahaman yang baik tentang SEO dan strategi konten digital.</li>
          </ul>
          <h3>3. Spesialis Media Sosial</h3>
          <ul>
            <li>Mengelola akun media sosial SuaraKritisNews.</li>
            <li>Membuat strategi konten untuk meningkatkan engagement dan jangkauan.</li>
            <li>Menganalisis performa media sosial dan tren terkini.</li>
          </ul>
          <h3>4. Pengembang Web (Front-end / Back-end)</h3>
          <ul>
            <li>Mengembangkan dan memelihara platform web SuaraKritisNews.</li>
            <li>Berpengalaman dengan Next.js, TypeScript, Tailwind CSS, dan Supabase.</li>
            <li>Mampu bekerja dalam tim dan beradaptasi dengan teknologi baru.</li>
          </ul>
          <h2>Cara Melamar</h2>
          <p>Kirimkan CV dan surat lamaran Anda ke email: <a href="mailto:hr@suarakritisnews.com">hr@suarakritisnews.com</a> dengan subjek: <strong>Lamaran - [Posisi yang Dilamar]</strong>.</p>
          <p>Kami menantikan Anda untuk bergabung dan bersama-sama membangun masa depan jurnalisme yang lebih baik!</p>
        </article>
      </main>
      <Footer />
    </div>
  );
}