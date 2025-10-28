"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProfileCompletionForm } from "@/components/auth/ProfileCompletionForm";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import Image from "next/image"; // Import Image

export default function CompleteProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleProfileCompletionSuccess = async () => {
    toast.success('Profil berhasil dilengkapi!');
    router.push('/'); // Arahkan ke halaman utama berita
    setIsDialogOpen(false);
  };

  const handleSkipProfileCompletion = async () => {
    toast.info('Pengisian profil dilewati. Anda akan diarahkan ke halaman utama berita.');
    setIsDialogOpen(false);
    router.push('/'); // Arahkan ke halaman utama berita
  };

  useEffect(() => {
    const checkProfileCompletion = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login'); // Arahkan ke login jika tidak terautentikasi
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('date_of_birth, gender')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 berarti tidak ada baris ditemukan
        console.error('Error fetching profile:', error.message);
        setIsDialogOpen(true); // Buka dialog jika ada error saat mengambil profil
      } else if (profile && profile.date_of_birth && profile.gender) {
        router.push('/'); // Arahkan ke halaman utama jika profil sudah lengkap
      } else {
        setIsDialogOpen(true); // Buka dialog jika profil belum lengkap
      }
      setLoading(false);
    };

    checkProfileCompletion();
  }, [router]);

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

  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[480px] max-h-[95vh] overflow-y-auto p-0">
            <DialogHeader className="sr-only">
              <DialogTitle>Lengkapi Profil Anda</DialogTitle>
              <DialogDescription>
                Mohon lengkapi informasi tanggal lahir dan jenis kelamin Anda.
              </DialogDescription>
            </DialogHeader>
            <ProfileCompletionForm onSuccess={handleProfileCompletionSuccess} onSkip={handleSkipProfileCompletion} />
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </div>
  );
}