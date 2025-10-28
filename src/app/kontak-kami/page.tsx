"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import React from "react";
import { useContactInfo, ContactInfoItem } from '@/hooks/use-contact-info';
import { Mail, Phone, MapPin, Globe, Text, Printer, Map } from 'lucide-react';
import { ContactForm } from '@/components/contact/ContactForm';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card'; // Import Card and CardContent

export default function KontakKamiPage() {
  const { contactInfo, loading, error } = useContactInfo({ onlyActive: true, sortBy: 'order_index' });

  const renderContactItem = (item: ContactInfoItem) => {
    const lucideIconSizeClasses = "h-12 w-12"; 

    switch (item.type) {
      case 'address':
        return (
          <Card key={item.id} className="shadow-sm p-4 flex flex-col items-center justify-center h-full">
            <CardContent className="p-0 flex flex-col items-center text-center">
              <MapPin className={`${lucideIconSizeClasses} text-gray-900 dark:text-white mb-2`} />
              <p className="text-xl font-semibold mb-2">{item.label}</p>
              <p className="text-base font-semibold text-gray-700 dark:text-gray-400 whitespace-pre-wrap">
                {item.value}
              </p>
            </CardContent>
          </Card>
        );
      case 'email':
        return (
          <Card key={item.id} className="shadow-sm p-4 flex flex-col items-center justify-center h-full">
            <CardContent className="p-0 flex flex-col items-center text-center">
              <Mail className={`${lucideIconSizeClasses} text-gray-900 dark:text-white mb-2`} />
              <p className="text-lg font-semibold mb-2">{item.label}</p>
              <a href={`mailto:${item.value}`} className="text-blue-700 hover:underline block mt-4">
                {item.value}
              </a>
            </CardContent>
          </Card>
        );
      case 'phone':
        return (
          <Card key={item.id} className="shadow-sm p-4 flex flex-col items-center justify-center h-full">
            <CardContent className="p-0 flex flex-col items-center text-center">
              <Phone className={`${lucideIconSizeClasses} text-gray-900 dark:text-white mb-2`} />
              <p className="text-lg font-semibold mb-2">{item.label}</p>
              <p className="text-sm text-gray-700 dark:text-gray-400 mt-4">{item.value}</p>
            </CardContent>
          </Card>
        );
      case 'whatsapp':
        return (
          <Card key={item.id} className="shadow-sm p-4 flex flex-col items-center justify-center h-full">
            <CardContent className="p-0 flex flex-col items-center text-center">
              <Phone className={`${lucideIconSizeClasses} text-gray-900 dark:text-white mb-2`} />
              <p className="text-lg font-semibold mb-2">{item.label}</p>
              <a href={`https://wa.me/${item.value.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline block mt-4">
                {item.value}
              </a>
            </CardContent>
          </Card>
        );
      case 'fax':
        return (
          <Card key={item.id} className="shadow-sm p-4 flex flex-col items-center justify-center h-full">
            <CardContent className="p-0 flex flex-col items-center text-center">
              <Printer className={`${lucideIconSizeClasses} text-gray-900 dark:text-white mb-2`} />
              <p className="text-lg font-semibold mb-2">{item.label}</p>
              <p className="text-sm text-gray-700 dark:text-gray-400 mt-4">{item.value}</p>
            </CardContent>
          </Card>
        );
      case 'social':
        return (
          <Card key={item.id} className="shadow-sm p-4 flex flex-col items-center justify-center h-full">
            <CardContent className="p-0 flex flex-col items-center text-center">
              <Globe className={`${lucideIconSizeClasses} text-gray-900 dark:text-white mb-2`} />
              <p className="text-lg font-semibold mb-2">{item.label}</p>
              <a href={item.value} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline block mt-4">
                {item.value}
              </a>
            </CardContent>
          </Card>
        );
      case 'section':
        return (
          <Card key={item.id} className="shadow-sm p-4 flex flex-col items-center justify-center h-full">
            <CardContent className="p-0 flex flex-col items-center text-center">
              <Text className={`${lucideIconSizeClasses} text-gray-900 dark:text-white mb-2`} />
              <p className="text-lg font-semibold mb-2">{item.label}</p>
              <p className="text-sm text-gray-700 dark:text-gray-400 whitespace-pre-wrap mt-4">{item.value}</p>
            </CardContent>
          </Card>
        );
      case 'maps':
        return (
          <Card key={item.id} className="shadow-sm flex flex-col items-center justify-center h-full">
            <CardContent className="flex flex-col items-center text-center p-8 space-y-4">
              <Map className={`${lucideIconSizeClasses} text-gray-900 dark:text-white`} />
              <p className="text-lg font-semibold">{item.label}</p>
              {item.image_url && (
                <div className="relative w-48 h-48"> {/* Removed <a> tag */}
                  <Image src={item.image_url} alt="Barcode Maps" fill className="object-contain" sizes="192px" unoptimized={true} />
                </div>
              )}
              {item.value && ( // Added a separate text link for the map URL
                <a href={item.value} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline text-sm">
                  Lihat di Peta
                </a>
              )}
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow container mx-auto px-8 py-8 bg-main-content-bg">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-700 dark:text-gray-300">Memuat informasi kontak...</p>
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
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md text-center text-red-500">
            <p>Error: {error}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const whatsappItem = contactInfo.find(item => item.type === 'whatsapp');
  const otherContactItems = contactInfo.filter(item => item.type !== 'whatsapp');

  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow container mx-auto px-8 py-8 bg-main-content-bg">
        <article className="bg-white dark:bg-gray-800 py-12 px-8 rounded-lg shadow-md prose prose-lg max-w-none text-gray-900 dark:text-gray-100">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-6 text-center">KONTAK KAMI</h1>
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 text-center max-w-3xl mx-auto">
            Pembaca yang terhormat, kami mengharapkan partisipasi Anda dalam memberi masukan, saran, serta kritik yang membangun agar kami bisa lebih baik dalam menyediakan informasi serta fitur-fitur yang berguna bagi pembaca di hari-hari mendatang.
          </p>
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-8 text-center">
            Silakan menghubungi kami:
          </p>

          {contactInfo.length === 0 ? (
            <p className="text-gray-500 text-center">Tidak ada informasi kontak yang tersedia.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-12">
              {whatsappItem && renderContactItem(whatsappItem)}
              {otherContactItems.map(renderContactItem)}
            </div>
          )}

          <hr className="my-12 border-gray-200 dark:border-gray-700" />

          <ContactForm />
        </article>
      </main>
      <Footer />
    </div>
  );
}