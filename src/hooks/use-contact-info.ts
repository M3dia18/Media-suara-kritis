"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ContactInfoItem {
  id: string;
  type: 'address' | 'email' | 'phone' | 'social' | 'section' | 'fax' | 'whatsapp' | 'maps'; // 'maps' added
  label: string;
  value: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  image_url: string | null; // Added image_url for barcode
}

interface UseContactInfoOptions {
  onlyActive?: boolean;
  sortBy?: 'order_index' | 'label' | 'created_at';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export function useContactInfo(options?: UseContactInfoOptions) {
  const {
    onlyActive = true,
    sortBy = 'order_index',
    sortOrder = 'asc',
    limit,
    offset,
  } = options || {};

  const [contactInfo, setContactInfo] = useState<ContactInfoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContactInfo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('contact_info').select('*');

      if (onlyActive) {
        query = query.eq('is_active', true);
      }

      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      if (limit !== undefined) {
        query = query.limit(limit);
      }
      if (offset !== undefined) {
        query = query.range(offset, offset + (limit || 0) - 1);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }
      setContactInfo(data || []);
    } catch (err: any) {
      console.error('Error fetching contact info:', err.message);
      setError(err.message || 'Gagal mengambil informasi kontak.');
      toast.error(`Gagal mengambil informasi kontak: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [onlyActive, sortBy, sortOrder, limit, offset]);

  useEffect(() => {
    fetchContactInfo();
  }, [fetchContactInfo]);

  return { contactInfo, loading, error, refetch: fetchContactInfo };
}