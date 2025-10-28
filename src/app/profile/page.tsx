"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { UserCommentsList } from "@/components/auth/UserCommentsList";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { UserBookmarksList } from "@/components/auth/UserBookmarksList"; // Import UserBookmarksList
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from '@/hooks/use-auth';
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, MessageCircle, Lock, Bookmark } from "lucide-react"; // Import Bookmark icon

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      toast.error('Anda harus login untuk melihat profil Anda.');
      router.push('/login');
    }
  }, [user, loading, router]);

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

  if (!user) {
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
    <div className="min-h-screen flex flex-col font-[family-name:var(--font-geist-sans)]">
      <Header />
      <main className="flex-grow flex items-center justify-center bg-gray-100 p-4">
        <div className="w-full max-w-3xl bg-white p-8 rounded-lg shadow-md">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Pengaturan Profil</h1>
          <Tabs defaultValue="edit-profile" className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-auto p-0 bg-gray-100 rounded-md mb-6"> {/* Adjusted grid-cols to 4 */}
              <TabsTrigger
                value="edit-profile"
                className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md flex items-center justify-center"
              >
                <User className="h-4 w-4 mr-2" /> Edit Profil
              </TabsTrigger>
              <TabsTrigger
                value="my-comments"
                className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md flex items-center justify-center"
              >
                <MessageCircle className="h-4 w-4 mr-2" /> Komentar Saya
              </TabsTrigger>
              <TabsTrigger
                value="my-bookmarks"
                className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md flex items-center justify-center"
              >
                <Bookmark className="h-4 w-4 mr-2" /> Tersimpan
              </TabsTrigger>
              <TabsTrigger
                value="change-password"
                className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md flex items-center justify-center"
              >
                <Lock className="h-4 w-4 mr-2" /> Ubah Kata Sandi
              </TabsTrigger>
            </TabsList>
            <TabsContent value="edit-profile">
              <ProfileForm onSuccess={() => toast.success('Profil berhasil diperbarui!')} />
            </TabsContent>
            <TabsContent value="my-comments">
              <UserCommentsList />
            </TabsContent>
            <TabsContent value="my-bookmarks">
              <UserBookmarksList />
            </TabsContent>
            <TabsContent value="change-password">
              <ChangePasswordForm onSuccess={() => toast.success('Kata sandi berhasil diubah!')} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}