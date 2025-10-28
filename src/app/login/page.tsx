"use client";

import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MpcLoginDialogContent } from '@/components/auth/MpcLoginDialogContent'; // Import komponen baru
import Image from 'next/image'; // Import Image

export default function LoginPage() {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(true); // Dialog terbuka secara default

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        router.push('/'); // Arahkan langsung ke halaman utama setelah login berhasil
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[480px] max-h-[95vh] overflow-y-auto p-0">
            <DialogHeader className="sr-only">
              <DialogTitle>Login MPC</DialogTitle>
              <DialogDescription>
                Masuk dengan nomor ponsel Anda.
              </DialogDescription>
            </DialogHeader>
            <MpcLoginDialogContent onClose={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </div>
  );
}