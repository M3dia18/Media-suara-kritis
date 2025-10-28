"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SocialMediaMetricItem } from './use-social-media-metrics';
import { KeywordRankingItem } from './use-keyword-rankings';
import { SiteHealthMetricItem } from './use-site-health-metrics';

interface WebPerformanceMetrics {
  id: string;
  daily_readers_vs_competitors: number;
  reach: number;
  impressions: number;
  created_at: string;
}

interface AudienceTrustMetrics {
  id: string;
  trust_level: number;
  independence_perception: number;
  created_at: string;
}

interface ContentAnalysisMetrics {
  id: string;
  engagement_rate: number;
  video_views: number;
  visits_per_category: { name: string; value: number }[];
  created_at: string;
}

interface AdCampaignPerformanceMetrics {
  id: string;
  click_through_rate: number;
  conversion_rate: number;
  impressions: number; // Added
  revenue: number; // Added
  created_at: string;
}

interface WebAnalyticsMetrics {
  id: string;
  created_at: string;
  total_visitors: number;
  unique_visitors: number;
  bounce_rate: number;
  avg_session_duration_seconds: number;
}

interface TrafficSourceMetrics {
  id: string;
  created_at: string;
  metric_date: string;
  source_name: string;
  visits_count: number;
}

interface SubscriptionMetrics {
  id: string;
  user_id: string;
  status: string;
  start_date: string;
  end_date: string | null;
  plan_type: string | null;
  amount_paid: number;
  created_at: string;
  updated_at: string;
  profiles?: { // Added profiles property
    first_name: string | null;
    last_name: string | null;
    email: string | null;
  } | null;
}

interface NewsRevenueMetrics {
  id: string;
  title: string;
  revenue: number;
  created_at: string;
}

interface AdminDashboardStats {
  total_news: number;
  total_comments: number;
  total_views: number;
  total_subscriptions: number; // Added
  total_ad_revenue: number; // Added
  total_news_revenue: number; // Added
}

interface AdminMetrics {
  webPerformance: WebPerformanceMetrics[];
  audienceTrust: AudienceTrustMetrics[];
  contentAnalysis: ContentAnalysisMetrics[];
  adCampaignPerformance: AdCampaignPerformanceMetrics[];
  webAnalytics: WebAnalyticsMetrics[];
  trafficSources: TrafficSourceMetrics[];
  socialMediaMetrics: SocialMediaMetricItem[];
  keywordRankings: KeywordRankingItem[];
  siteHealthMetrics: SiteHealthMetricItem[];
  subscriptions: SubscriptionMetrics[]; // Added
  newsRevenue: NewsRevenueMetrics[]; // Added
  dashboardStats: AdminDashboardStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

interface UseAdminMetricsOptions {
  startDate?: Date | null;
  endDate?: Date | null;
}

export function useAdminMetrics(options?: UseAdminMetricsOptions): AdminMetrics {
  const { startDate, endDate } = options || {};

  const [webPerformance, setWebPerformance] = useState<WebPerformanceMetrics[]>([]);
  const [audienceTrust, setAudienceTrust] = useState<AudienceTrustMetrics[]>([]);
  const [contentAnalysis, setContentAnalysis] = useState<ContentAnalysisMetrics[]>([]);
  const [adCampaignPerformance, setAdCampaignPerformance] = useState<AdCampaignPerformanceMetrics[]>([]);
  const [webAnalytics, setWebAnalytics] = useState<WebAnalyticsMetrics[]>([]);
  const [trafficSources, setTrafficSources] = useState<TrafficSourceMetrics[]>([]);
  const [socialMediaMetrics, setSocialMediaMetrics] = useState<SocialMediaMetricItem[]>([]);
  const [keywordRankings, setKeywordRankings] = useState<KeywordRankingItem[]>([]);
  const [siteHealthMetrics, setSiteHealthMetrics] = useState<SiteHealthMetricItem[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionMetrics[]>([]); // Added
  const [newsRevenue, setNewsRevenue] = useState<NewsRevenueMetrics[]>([]); // Added
  const [dashboardStats, setDashboardStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let queryDateFilter = (query: any, dateColumn: string = 'created_at') => {
        if (startDate) {
          query = query.gte(dateColumn, startDate.toISOString());
        }
        if (endDate) {
          query = query.lte(dateColumn, endDate.toISOString());
        }
        return query;
      };

      // Fetch Web Performance Metrics
      let webQuery = supabase.from('web_performance_metrics').select('*').order('created_at', { ascending: true });
      webQuery = queryDateFilter(webQuery);
      const { data: webData, error: webError } = await webQuery;
      if (webError) throw webError;
      setWebPerformance(webData || []);

      // Fetch Audience Trust Metrics
      let audienceQuery = supabase.from('audience_trust_metrics').select('*').order('created_at', { ascending: true });
      audienceQuery = queryDateFilter(audienceQuery);
      const { data: audienceData, error: audienceError } = await audienceQuery;
      if (audienceError) throw audienceError;
      setAudienceTrust(audienceData || []);

      // Fetch Content Analysis Metrics
      let contentQuery = supabase.from('content_analysis_metrics').select('*').order('created_at', { ascending: true });
      contentQuery = queryDateFilter(contentQuery);
      const { data: contentData, error: contentError } = await contentQuery;
      if (contentError) throw contentError;
      setContentAnalysis(contentData || []);

      // Fetch Ad Campaign Performance Metrics
      let adQuery = supabase.from('ad_campaign_performance_metrics').select('*').order('created_at', { ascending: true });
      adQuery = queryDateFilter(adQuery);
      const { data: adData, error: adError } = await adQuery;
      if (adError) throw adError;
      setAdCampaignPerformance(adData || []);

      // Fetch Web Analytics Metrics
      let webAnalyticsQuery = supabase.from('web_analytics_metrics').select('*').order('created_at', { ascending: true });
      webAnalyticsQuery = queryDateFilter(webAnalyticsQuery);
      const { data: webAnalyticsData, error: webAnalyticsError } = await webAnalyticsQuery;
      if (webAnalyticsError) throw webAnalyticsError;
      setWebAnalytics(webAnalyticsData || []);

      // Fetch Traffic Sources
      let trafficSourcesQuery = supabase.from('traffic_sources').select('*').order('metric_date', { ascending: true });
      trafficSourcesQuery = queryDateFilter(trafficSourcesQuery, 'metric_date');
      const { data: trafficSourcesData, error: trafficSourcesError } = await trafficSourcesQuery;
      if (trafficSourcesError) throw trafficSourcesError;
      setTrafficSources(trafficSourcesData || []);

      // Fetch Social Media Metrics
      let socialMediaQuery = supabase.from('social_media_metrics').select('*').order('metric_date', { ascending: true });
      socialMediaQuery = queryDateFilter(socialMediaQuery, 'metric_date');
      const { data: socialMediaData, error: socialMediaError } = await socialMediaQuery;
      if (socialMediaError) throw socialMediaError;
      setSocialMediaMetrics(socialMediaData || []);

      // Fetch Keyword Rankings
      let keywordRankingsQuery = supabase.from('keyword_rankings').select('*').order('metric_date', { ascending: true });
      keywordRankingsQuery = queryDateFilter(keywordRankingsQuery, 'metric_date');
      const { data: keywordRankingsData, error: keywordRankingsError } = await keywordRankingsQuery;
      if (keywordRankingsError) throw keywordRankingsError;
      setKeywordRankings(keywordRankingsData || []);

      // Fetch Site Health Metrics
      let siteHealthMetricsQuery = supabase.from('site_health_metrics').select('*').order('metric_date', { ascending: true });
      siteHealthMetricsQuery = queryDateFilter(siteHealthMetricsQuery, 'metric_date');
      const { data: siteHealthMetricsData, error: siteHealthMetricsError } = await siteHealthMetricsQuery;
      if (siteHealthMetricsError) throw siteHealthMetricsError;
      setSiteHealthMetrics(siteHealthMetricsData || []);

      // Fetch Subscriptions (New)
      let subscriptionsQuery = supabase.from('subscriptions').select(`
        *,
        profiles(first_name, last_name)
      `).order('created_at', { ascending: true });
      subscriptionsQuery = queryDateFilter(subscriptionsQuery);
      const { data: subscriptionsData, error: subscriptionsError } = await subscriptionsQuery;
      if (subscriptionsError) throw subscriptionsError;

      // Fetch emails for subscription users
      const subscriptionUserIds = [...new Set(subscriptionsData?.map(s => s.user_id) || [])];
      let authUserMap = new Map<string, string>();
      if (subscriptionUserIds.length > 0) {
        const { data: authUserDetails, error: rpcError } = await supabase.rpc('get_auth_user_details', { user_ids: subscriptionUserIds });
        if (rpcError) {
          console.warn('RPC Error fetching auth user details for subscriptions:', rpcError.message);
        } else {
          authUserMap = new Map((authUserDetails as any[] || []).map((u: any) => [u.id, u.email]));
        }
      }

      const formattedSubscriptions: SubscriptionMetrics[] = (subscriptionsData || []).map((sub: any) => ({
        ...sub,
        profiles: sub.profiles ? {
          ...sub.profiles,
          email: authUserMap.get(sub.user_id) || null,
        } : null,
      }));
      setSubscriptions(formattedSubscriptions);

      // Fetch News Revenue (New)
      let newsRevenueQuery = supabase.from('news').select('id, title, revenue, created_at').order('created_at', { ascending: true });
      newsRevenueQuery = queryDateFilter(newsRevenueQuery);
      const { data: newsRevenueData, error: newsRevenueError } = await newsRevenueQuery;
      if (newsRevenueError) throw newsRevenueError;
      setNewsRevenue(newsRevenueData || []);

      // Fetch dynamic dashboard stats (aggregated for the selected period)
      let newsCountQuery = supabase.from('news').select('*', { count: 'exact', head: true });
      newsCountQuery = queryDateFilter(newsCountQuery);
      const { count: newsCount, error: newsError } = await newsCountQuery;
      if (newsError) throw newsError;

      let commentsCountQuery = supabase.from('comments').select('*', { count: 'exact', head: true });
      commentsCountQuery = queryDateFilter(commentsCountQuery);
      const { count: commentsCount, error: commentsError } = await commentsCountQuery;
      if (commentsError) throw commentsError;

      let viewsCountQuery = supabase.from('views').select('*', { count: 'exact', head: true });
      viewsCountQuery = queryDateFilter(viewsCountQuery);
      const { count: viewsCount, error: viewsError } = await viewsCountQuery;
      if (viewsError) throw viewsError;

      let subscriptionsCountQuery = supabase.from('subscriptions').select('*', { count: 'exact', head: true });
      subscriptionsCountQuery = queryDateFilter(subscriptionsCountQuery);
      const { count: subscriptionsCount, error: subscriptionsCountError } = await subscriptionsCountQuery;
      if (subscriptionsCountError) throw subscriptionsCountError;

      let adRevenueSumQuery = supabase.from('ad_campaign_performance_metrics').select('revenue', { count: 'exact', head: false });
      adRevenueSumQuery = queryDateFilter(adRevenueSumQuery);
      const { data: adRevenueData, error: adRevenueError } = await adRevenueSumQuery;
      if (adRevenueError) throw adRevenueError;
      const totalAdRevenue = adRevenueData?.reduce((sum, item) => sum + (item.revenue || 0), 0) || 0;

      let newsRevenueSumQuery = supabase.from('news').select('revenue', { count: 'exact', head: false });
      newsRevenueSumQuery = queryDateFilter(newsRevenueSumQuery);
      const { data: newsRevenueSumData, error: newsRevenueSumError } = await newsRevenueSumQuery;
      if (newsRevenueSumError) throw newsRevenueSumError;
      const totalNewsRevenue = newsRevenueSumData?.reduce((sum, item) => sum + (item.revenue || 0), 0) || 0;

      setDashboardStats({
        total_news: newsCount || 0,
        total_comments: commentsCount || 0,
        total_views: viewsCount || 0,
        total_subscriptions: subscriptionsCount || 0,
        total_ad_revenue: totalAdRevenue,
        total_news_revenue: totalNewsRevenue,
      });

    } catch (err: any) {
      console.error('Error fetching admin metrics:', err.message);
      setError(err.message || 'Failed to fetch metrics');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchMetrics();

    // Setup Realtime subscriptions
    const channel = supabase.channel('admin_metrics_channel');

    const handleRealtimeUpdate = (payload: any) => {
      console.log('Realtime update received:', payload);
      fetchMetrics();
    };

    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'web_performance_metrics' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'audience_trust_metrics' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'content_analysis_metrics' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ad_campaign_performance_metrics' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'web_analytics_metrics' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'traffic_sources' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'social_media_metrics' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'keyword_rankings' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_health_metrics' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subscriptions' }, handleRealtimeUpdate) // New subscription
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news' }, handleRealtimeUpdate) // News table for revenue
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, handleRealtimeUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'views' }, handleRealtimeUpdate)
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [fetchMetrics]);

  return {
    webPerformance,
    audienceTrust,
    contentAnalysis,
    adCampaignPerformance,
    webAnalytics,
    trafficSources,
    socialMediaMetrics,
    keywordRankings,
    siteHealthMetrics,
    subscriptions, // New return
    newsRevenue, // New return
    dashboardStats,
    loading,
    error,
    refetch: fetchMetrics,
  };
}