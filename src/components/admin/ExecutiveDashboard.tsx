"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download, Users, MessageCircle, Eye, DollarSign, Newspaper, TrendingUp } from 'lucide-react';
import { exportToCsv, exportToPdf } from '@/lib/utils';

interface ExecutiveDashboardProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function ExecutiveDashboard({ startDate, endDate, hideExportButtons = false }: ExecutiveDashboardProps) {
  const { profile, loading: authLoading } = useAuth();
  const {
    dashboardStats,
    webAnalytics,
    adCampaignPerformance,
    subscriptions,
    loading,
    error,
  } = useAdminMetrics({ startDate, endDate });

  if (authLoading || loading) return <div className="text-center py-8">Memuat data dashboard eksekutif...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  if (profile && profile.role !== 'admin') {
    return <div className="text-center py-8 text-red-500">Anda tidak memiliki izin untuk melihat dashboard ini.</div>;
  }

  // Prepare data for trend charts
  const webAnalyticsTrendData = webAnalytics
    .map(metric => ({
      date: format(parseISO(metric.created_at), 'yyyy-MM-dd', { locale: localeId }),
      total_visitors: metric.total_visitors,
      unique_visitors: metric.unique_visitors,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const adRevenueTrendData = adCampaignPerformance
    .map(metric => ({
      date: format(parseISO(metric.created_at), 'yyyy-MM-dd', { locale: localeId }),
      revenue: metric.revenue,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const subscriptionTrendData = subscriptions
    .map(sub => ({
      date: format(parseISO(sub.created_at), 'yyyy-MM-dd', { locale: localeId }),
      new_subscriptions: (sub.status === 'active' || sub.status === 'trial') ? 1 : 0,
      cancellations: sub.status === 'cancelled' ? 1 : 0,
    }))
    .reduce((acc, current) => {
      const existing = acc.find(item => item.date === current.date);
      if (existing) {
        existing.new_subscriptions += current.new_subscriptions;
        existing.cancellations += current.cancellations;
      } else {
        acc.push({ ...current });
      }
      return acc;
    }, [] as { date: string; new_subscriptions: number; cancellations: number }[])
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const combinedRevenueTrendData = adRevenueTrendData.map(ad => {
    const news = (dashboardStats?.total_news_revenue || 0) / adRevenueTrendData.length; // Simplified for now
    return {
      date: ad.date,
      ad_revenue: ad.revenue,
      news_revenue: news,
      total_revenue: ad.revenue + news,
    };
  });

  const handleExportSummaryCsv = () => {
    const exportData = [
      { Metric: 'Total Berita', Value: dashboardStats?.total_news || 0 },
      { Metric: 'Total Komentar', Value: dashboardStats?.total_comments || 0 },
      { Metric: 'Total Dilihat', Value: dashboardStats?.total_views || 0 },
      { Metric: 'Total Langganan', Value: dashboardStats?.total_subscriptions || 0 },
      { Metric: 'Total Pendapatan Iklan', Value: dashboardStats?.total_ad_revenue || 0 },
      { Metric: 'Total Pendapatan Artikel', Value: dashboardStats?.total_news_revenue || 0 },
      { Metric: 'Total Pendapatan Gabungan', Value: (dashboardStats?.total_ad_revenue || 0) + (dashboardStats?.total_news_revenue || 0) },
    ];
    exportToCsv('executive_summary.csv', exportData);
  };

  const handleExportSummaryPdf = () => {
    exportToPdf('executive-summary-content', 'executive_summary.pdf');
  };

  return (
    <div className="space-y-8 print:block print:space-y-6">
      <div className="flex justify-between items-center mb-6 print:hidden">
        <h2 className="text-3xl font-bold text-gray-900">Dashboard Eksekutif</h2>
        {!hideExportButtons && (
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleExportSummaryCsv} disabled={!dashboardStats}>
              <Download className="mr-2 h-4 w-4" /> Ekspor Ringkasan CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportSummaryPdf} disabled={!dashboardStats}>
              <Download className="mr-2 h-4 w-4" /> Ekspor Ringkasan PDF
            </Button>
          </div>
        )}
      </div>

      {/* Combined Key Metrics */}
      <div id="executive-summary-content" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:grid-cols-3 print:gap-4">
        <Card className="shadow-lg print:shadow-none print:border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Total Berita</CardTitle>
            <Newspaper className="h-6 w-6 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold text-blue-700 print:text-3xl">
              {dashboardStats?.total_news?.toLocaleString() || '0'}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg print:shadow-none print:border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Total Komentar</CardTitle>
            <MessageCircle className="h-6 w-6 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold text-green-700 print:text-3xl">
              {dashboardStats?.total_comments?.toLocaleString() || '0'}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg print:shadow-none print:border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Total Dilihat</CardTitle>
            <Eye className="h-6 w-6 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold text-yellow-700 print:text-3xl">
              {dashboardStats?.total_views?.toLocaleString() || '0'}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg print:shadow-none print:border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Total Langganan</CardTitle>
            <Users className="h-6 w-6 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold text-purple-700 print:text-3xl">
              {dashboardStats?.total_subscriptions?.toLocaleString() || '0'}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg print:shadow-none print:border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Total Pendapatan Iklan</CardTitle>
            <DollarSign className="h-6 w-6 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold text-red-700 print:text-3xl">
              {dashboardStats?.total_ad_revenue?.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) || 'Rp0'}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg print:shadow-none print:border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Total Pendapatan Artikel</CardTitle>
            <DollarSign className="h-6 w-6 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold text-orange-700 print:text-3xl">
              {dashboardStats?.total_news_revenue?.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) || 'Rp0'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Long-term Trends */}
      <h3 className="text-2xl font-bold text-gray-900 mb-4 mt-8 print:text-xl print:mt-6">Tren Jangka Panjang</h3>

      {/* Web Analytics Trend */}
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Pengunjung Situs</CardTitle>
          {!hideExportButtons && (
            <Button variant="outline" size="sm" onClick={() => exportToPdf('web-analytics-trend-content', 'web_analytics_trend.pdf')} disabled={webAnalyticsTrendData.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          )}
        </CardHeader>
        <CardContent id="web-analytics-trend-content">
          <div className="h-60 w-full print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={webAnalyticsTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total_visitors" stroke="#8884d8" activeDot={{ r: 8 }} name="Total Pengunjung" />
                <Line type="monotone" dataKey="unique_visitors" stroke="#82ca9d" activeDot={{ r: 8 }} name="Pengunjung Unik" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Ad Revenue Trend */}
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Pendapatan Iklan</CardTitle>
          {!hideExportButtons && (
            <Button variant="outline" size="sm" onClick={() => exportToPdf('ad-revenue-trend-content', 'ad_revenue_trend.pdf')} disabled={adRevenueTrendData.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          )}
        </CardHeader>
        <CardContent id="ad-revenue-trend-content">
          <div className="h-60 w-full print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={adRevenueTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value: number) => value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })} />
                <Tooltip formatter={(value: number) => value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#ff7300" activeDot={{ r: 8 }} name="Pendapatan Iklan" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Subscription Trend */}
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Langganan</CardTitle>
          {!hideExportButtons && (
            <Button variant="outline" size="sm" onClick={() => exportToPdf('subscription-trend-content', 'subscription_trend.pdf')} disabled={subscriptionTrendData.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          )}
        </CardHeader>
        <CardContent id="subscription-trend-content">
          <div className="h-60 w-full print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={subscriptionTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="new_subscriptions" stroke="#00C49F" activeDot={{ r: 8 }} name="Langganan Baru" />
                <Line type="monotone" dataKey="cancellations" stroke="#FF8042" activeDot={{ r: 8 }} name="Pembatalan" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Combined Revenue Trend */}
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Pendapatan Gabungan</CardTitle>
          {!hideExportButtons && (
            <Button variant="outline" size="sm" onClick={() => exportToPdf('combined-revenue-trend-content', 'combined_revenue_trend.pdf')} disabled={combinedRevenueTrendData.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          )}
        </CardHeader>
        <CardContent id="combined-revenue-trend-content">
          <div className="h-60 w-full print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={combinedRevenueTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value: number) => value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })} />
                <Tooltip formatter={(value: number) => value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })} />
                <Legend />
                <Line type="monotone" dataKey="ad_revenue" stroke="#ff7300" activeDot={{ r: 8 }} name="Pendapatan Iklan" />
                <Line type="monotone" dataKey="news_revenue" stroke="#8884d8" activeDot={{ r: 8 }} name="Pendapatan Artikel" />
                <Line type="monotone" dataKey="total_revenue" stroke="#00C49F" activeDot={{ r: 8 }} name="Total Pendapatan" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}