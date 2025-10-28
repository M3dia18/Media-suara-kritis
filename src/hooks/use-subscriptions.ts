"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface SubscriptionItem {
  id: string;
  user_id: string;
  status: string;
  start_date: string;
  end_date: string | null;
  plan_type: string | null;
  amount_paid: number;
  created_at: string;
  updated_at: string;
  profiles?: {
    first_name: string | null;
    last_name: string | null;
    email: string | null; // Assuming email can be fetched via RPC or joined
  } | null;
}

interface UseSubscriptionsOptions {
  limit?: number;
  offset?: number;
  sortBy?: 'created_at' | 'start_date' | 'amount_paid';
  sortOrder?: 'asc' | 'desc';
  status?: string;
  planType?: string;
  startDate?: Date | null;
  endDate?: Date | null;
}

export function useSubscriptions(options?: UseSubscriptionsOptions) {
  const {
    limit = 10,
    offset = 0,
    sortBy = 'created_at',
    sortOrder = 'desc',
    status,
    planType,
    startDate,
    endDate,
  } = options || {};

  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('subscriptions')
        .select(`
          id,
          user_id,
          status,
          start_date,
          end_date,
          plan_type,
          amount_paid,
          created_at,
          updated_at,
          profiles(first_name, last_name)
        `, { count: 'exact' });

      if (status) {
        query = query.eq('status', status);
      }
      if (planType) {
        query = query.eq('plan_type', planType);
      }
      if (startDate) {
        query = query.gte('start_date', startDate.toISOString());
      }
      if (endDate) {
        query = query.lte('end_date', endDate.toISOString());
      }

      query = query.order(sortBy, { ascending: sortOrder === 'asc' });
      query = query.range(offset, offset + limit - 1);

      const { data, count, error: fetchError } = await query;

      if (fetchError) {
        throw fetchError;
      }

      setTotalCount(count || 0);

      // Fetch emails for users
      const userIds = [...new Set(data?.map(s => s.user_id) || [])];
      let authUserMap = new Map<string, string>();
      if (userIds.length > 0) {
        const { data: authUserDetails, error: rpcError } = await supabase.rpc('get_auth_user_details', { user_ids: userIds });
        if (rpcError) {
          console.warn('RPC Error fetching auth user details for subscriptions:', rpcError.message);
        } else {
          authUserMap = new Map((authUserDetails as any[] || []).map((u: any) => [u.id, u.email]));
        }
      }

      const formattedSubscriptions: SubscriptionItem[] = (data || []).map((sub: any) => ({
        ...sub,
        profiles: sub.profiles ? {
          ...sub.profiles,
          email: authUserMap.get(sub.user_id) || null,
        } : null,
      }));

      setSubscriptions(formattedSubscriptions);
    } catch (err: any) {
      console.error('Error fetching subscriptions:', err.message);
      setError(err.message || 'Gagal mengambil data langganan.');
      toast.error(`Gagal mengambil data langganan: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, sortBy, sortOrder, status, planType, startDate, endDate]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  return { subscriptions, totalCount, loading, error, refetch: fetchSubscriptions };
}