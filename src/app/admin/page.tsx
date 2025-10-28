"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAuth } from '@/hooks/use-auth';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button'; // Import Button component
import { ChevronLeft } from 'lucide-react'; // Import ChevronLeft icon

export default function AdminPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        toast.error('Anda harus login untuk mengakses halaman admin.');
        router.push('/login');
      } else if (profile && profile.role !== 'admin') {
        toast.error('Anda tidak memiliki izin untuk mengakses halaman ini.');
        router.push('/'); // Redirect ke halaman utama jika bukan admin
      }
    }
  }, [user, profile, loading, router]);

  const handleGoBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
          <p>Memuat...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user || (profile && profile.role !== 'admin')) {
    // Render nothing or a simple message while redirecting
    return (
      <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
        <Header />
        <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
          <p className="text-red-500">Akses Ditolak.</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow container mx-auto px-8 py-8 min-h-[calc(100vh-var(--header-height)-var(--footer-height))]">
        <div className="mb-6 flex items-center">
          <Button variant="outline" onClick={handleGoBack} className="mr-4">
            <ChevronLeft className="h-4 w-4 mr-2" /> Kembali
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Halaman Admin</h1>
        </div>
        <AdminLayout />
      </main>
      <Footer />
    </div>
  );
}