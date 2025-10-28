"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface AuthState {
  user: any | null; // Supabase User object
  profile: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
    date_of_birth: string | null;
    gender: string | null;
    role: string; // Add role to profile interface
  } | null;
  loading: boolean;
  logout: () => Promise<void>;
  refetch: () => void; // Added refetch function to AuthState
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<AuthState['profile']>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchUserProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, avatar_url, date_of_birth, gender, role')
      .eq('id', userId)
      .maybeSingle(); // Menggunakan .maybeSingle() untuk menangani kasus tidak ada profil

    if (error) {
      console.error('Error fetching user profile:', error.message);
      setProfile(null);
    } else {
      setProfile(data); // data akan berupa objek profil atau null
    }
  }, []);

  const refetchAuth = useCallback(async () => {
    setLoading(true);
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    setUser(currentUser);
    if (currentUser) {
      await fetchUserProfile(currentUser.id);
    } else {
      setProfile(null);
    }
    setLoading(false);
  }, [fetchUserProfile]);


  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      if (currentUser) {
        fetchUserProfile(currentUser.id);
      } else {
        setProfile(null); // Hapus profil jika tidak ada pengguna
      }
      setLoading(false);
    });

    // Initial check
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      if (currentUser) {
        await fetchUserProfile(currentUser.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [fetchUserProfile]);

  const logout = useCallback(async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      toast.success('Anda telah berhasil logout.');
      router.push('/login'); // Redirect ke halaman login setelah logout
    } catch (err: any) {
      console.error('Error during logout:', err.message);
      toast.error(`Gagal logout: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [router]);

  return { user, profile, loading, logout, refetch: refetchAuth };
}