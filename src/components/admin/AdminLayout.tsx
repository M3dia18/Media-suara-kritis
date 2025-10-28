"use client";

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { WebSystemPerformance } from '@/components/admin/WebSystemPerformance';
import { AudienceTrustMetrics } from '@/components/admin/AudienceTrustMetrics';
import { ContentAnalysis } from '@/components/admin/ContentAnalysis';
import { AdCampaignPerformance } from '@/components/admin/AdCampaignPerformance';
import { NewsList } from '@/components/admin/NewsList';
import { ImageGallery } from '@/components/admin/ImageGallery';
import { QuickLinkList } from '@/components/admin/QuickLinkList';
import { AdList } from '@/components/admin/AdList';
import { InfographicList } from '@/components/admin/InfographicList';
import { PhotoList } from '@/components/admin/PhotoList';
import { VideoList } from '@/components/admin/VideoList';
import { CommentList } from '@/components/admin/CommentList';
import { ContactInfoList } from '@/components/admin/ContactInfoList';
import { AboutUsList } from '@/components/admin/AboutUsList';
import { RedaksiList } from '@/components/admin/RedaksiList';
import { PedomanMediaSiberList } from '@/components/admin/PedomanMediaSiberList';
import { AdInfoDisplay } from '@/components/admin/AdInfoDisplay';
import { AdInquiryList } from '@/components/admin/AdInquiryList';
import { ContactInquiryList } from '@/components/admin/ContactInquiryList';
import { UserList } from '@/components/admin/UserList';
import { TrendingIssuesSection } from '@/components/admin/TrendingIssuesSection';
import { WebAnalyticsDashboard } from '@/components/admin/WebAnalyticsDashboard';
import { SocialMediaDashboard } from '@/components/admin/SocialMediaDashboard';
import { SEODashboard } from '@/components/admin/SEODashboard';
import { SubscriptionPerformance } from '@/components/admin/SubscriptionPerformance';
import { RevenuePerArticle } from '@/components/admin/RevenuePerArticle';
import { ExecutiveDashboard } from '@/components/admin/ExecutiveDashboard'; // New import for ExecutiveDashboard
import { useAuth } from '@/hooks/use-auth';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { DateRangePicker } from '@/components/admin/DateRangePicker';
import { DateRange } from 'react-day-picker';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { exportToPdf } from '@/lib/utils';

export function AdminLayout() {
  const { profile, loading } = useAuth();
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const handleExportCombinedPdf = () => {
    exportToPdf('combined-admin-report', 'laporan_admin_gabungan.pdf');
  };

  if (loading) {
    return (
      <div className="text-center py-8">Memuat layout admin...</div>
    );
  }

  // Render a restricted view or nothing if not an admin
  if (profile && profile.role !== 'admin') {
    return (
      <div className="w-full">
        <Tabs defaultValue="news-list" className="w-full">
          <ScrollArea className="w-full whitespace-nowrap rounded-lg border bg-gray-50 p-4 mb-8">
            <TabsList className="inline-flex h-auto items-center justify-start gap-x-4">
              <TabsTrigger
                key="news-list-trigger"
                value="news-list"
                className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
              >
                Daftar Berita
              </TabsTrigger>
              <TabsTrigger
                key="image-gallery-trigger"
                value="image-gallery"
                className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
              >
                Galeri Gambar
              </TabsTrigger>
              <TabsTrigger
                key="ad-list-trigger"
                value="ad-list"
                className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
              >
                Daftar Iklan
              </TabsTrigger>
              <TabsTrigger
                key="ad-info-trigger"
                value="ad-info"
                className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
              >
                Info Iklan
              </TabsTrigger>
              <TabsTrigger
                key="ad-inquiry-list-trigger"
                value="ad-inquiry-list"
                className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
              >
                Pertanyaan Iklan
              </TabsTrigger>
              <TabsTrigger
                key="contact-inquiry-list-trigger"
                value="contact-inquiry-list"
                className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
              >
                Pertanyaan Kontak
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
          <TabsContent value="news-list">
            <NewsList />
          </TabsContent>
          <TabsContent value="image-gallery">
            <ImageGallery />
          </TabsContent>
          <TabsContent value="ad-list">
            <AdList />
          </TabsContent>
          <TabsContent value="ad-info">
            <AdInfoDisplay />
          </TabsContent>
          <TabsContent value="ad-inquiry-list">
            <AdInquiryList />
          </TabsContent>
          <TabsContent value="contact-inquiry-list">
            <ContactInquiryList />
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // Full admin view for 'admin' role
  return (
    <div className="w-full">
      <Tabs defaultValue="executive-dashboard" className="w-full"> {/* Changed default value */}
        <ScrollArea className="w-full whitespace-nowrap rounded-lg border bg-gray-50 p-4 mb-8">
          <TabsList className="inline-flex h-auto items-center justify-start gap-x-4">
            <TabsTrigger
              key="executive-dashboard-trigger" // New Tab Trigger
              value="executive-dashboard"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Dashboard Eksekutif
            </TabsTrigger>
            <TabsTrigger
              key="dashboard-system-trigger"
              value="dashboard-system"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Dashboard System
            </TabsTrigger>
            <TabsTrigger
              key="web-analytics-trigger"
              value="web-analytics"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Analitik Web
            </TabsTrigger>
            <TabsTrigger
              key="social-media-dashboard-trigger"
              value="social-media-dashboard"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Dashboard Media Sosial
            </TabsTrigger>
            <TabsTrigger
              key="seo-dashboard-trigger"
              value="seo-dashboard"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Dashboard SEO
            </TabsTrigger>
            <TabsTrigger
              key="monetization-dashboard-trigger"
              value="monetization-dashboard"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Dashboard Monetisasi
            </TabsTrigger>
            <TabsTrigger
              key="news-list-admin-trigger"
              value="news-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Daftar Berita
            </TabsTrigger>
            <TabsTrigger
              key="image-gallery-admin-trigger"
              value="image-gallery"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Galeri Gambar
            </TabsTrigger>
            <TabsTrigger
              key="ad-list-admin-trigger"
              value="ad-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Daftar Iklan
            </TabsTrigger>
            <TabsTrigger
              key="ad-info-trigger"
              value="ad-info"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Info Iklan
            </TabsTrigger>
            <TabsTrigger
              key="ad-inquiry-list-trigger"
              value="ad-inquiry-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Pertanyaan Iklan
            </TabsTrigger>
            <TabsTrigger
              key="contact-inquiry-list-trigger"
              value="contact-inquiry-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Pertanyaan Kontak
            </TabsTrigger>
            <TabsTrigger
              key="infographic-list-trigger"
              value="infographic-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Daftar Infografik
            </TabsTrigger>
            <TabsTrigger
              key="photo-list-trigger"
              value="photo-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Daftar Foto
            </TabsTrigger>
            <TabsTrigger
              key="video-list-trigger"
              value="video-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Daftar Video
            </TabsTrigger>
            <TabsTrigger
              key="comment-list-trigger"
              value="comment-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Daftar Komentar
            </TabsTrigger>
            <TabsTrigger
              key="quick-links-trigger"
              value="quick-links"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              INFORMASI
            </TabsTrigger>
            <TabsTrigger
              key="contact-info-trigger"
              value="contact-info"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Kelola Kontak
            </TabsTrigger>
            <TabsTrigger
              key="about-us-trigger"
              value="about-us"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Tentang Kami
            </TabsTrigger>
            <TabsTrigger
              key="redaksi-trigger"
              value="redaksi"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Redaksi
            </TabsTrigger>
            <TabsTrigger
              key="pedoman-media-siber-trigger"
              value="pedoman-media-siber"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Pedoman Media Siber
            </TabsTrigger>
            <TabsTrigger
              key="user-list-trigger"
              value="user-list"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Daftar Pengguna
            </TabsTrigger>
            <TabsTrigger
              key="trending-issues-trigger"
              value="trending-issues"
              className="bg-white border border-gray-200 shadow-sm hover:bg-gray-100 data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:border-blue-700 text-gray-700 font-semibold py-2 px-4 rounded-md min-h-[40px]"
            >
              Trending Isu
            </TabsTrigger>
          </TabsList>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
        <TabsContent value="executive-dashboard"> {/* New Tab Content */}
          <div className="mb-6 flex justify-end items-center print:hidden">
            <DateRangePicker date={dateRange} setDate={setDateRange} />
          </div>
          <ExecutiveDashboard startDate={dateRange?.from} endDate={dateRange?.to} />
        </TabsContent>
        <TabsContent value="dashboard-system">
          <div className="mb-6 flex justify-end items-center print:hidden">
            <DateRangePicker date={dateRange} setDate={setDateRange} />
            <Button variant="outline" size="sm" onClick={handleExportCombinedPdf} className="ml-4">
              <Download className="mr-2 h-4 w-4" /> Ekspor Laporan Gabungan PDF
            </Button>
          </div>
          <div id="combined-admin-report" className="space-y-8 p-4 bg-white rounded-lg shadow-md print:p-0 print:shadow-none print:bg-transparent">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center print:text-2xl print:mb-4">Laporan Metrik Admin Gabungan</h2>
            <WebSystemPerformance startDate={dateRange?.from} endDate={dateRange?.to} hideExportButtons={true} />
            <AudienceTrustMetrics startDate={dateRange?.from} endDate={dateRange?.to} hideExportButtons={true} />
            <ContentAnalysis startDate={dateRange?.from} endDate={dateRange?.to} hideExportButtons={true} />
            <TrendingIssuesSection startDate={dateRange?.from} endDate={dateRange?.to} hideExportButtons={true} />
            <AdCampaignPerformance startDate={dateRange?.from} endDate={dateRange?.to} hideExportButtons={true} />
            <AdminDashboard startDate={dateRange?.from} endDate={dateRange?.to} hideExportButtons={true} />
          </div>
        </TabsContent>
        <TabsContent value="web-analytics">
          <div className="mb-6 flex justify-end items-center print:hidden">
            <DateRangePicker date={dateRange} setDate={setDateRange} />
          </div>
          <WebAnalyticsDashboard startDate={dateRange?.from} endDate={dateRange?.to} />
        </TabsContent>
        <TabsContent value="social-media-dashboard">
          <div className="mb-6 flex justify-end items-center print:hidden">
            <DateRangePicker date={dateRange} setDate={setDateRange} />
          </div>
          <SocialMediaDashboard startDate={dateRange?.from} endDate={dateRange?.to} />
        </TabsContent>
        <TabsContent value="seo-dashboard">
          <div className="mb-6 flex justify-end items-center print:hidden">
            <DateRangePicker date={dateRange} setDate={setDateRange} />
          </div>
          <SEODashboard startDate={dateRange?.from} endDate={dateRange?.to} />
        </TabsContent>
        <TabsContent value="monetization-dashboard">
          <div className="mb-6 flex justify-end items-center print:hidden">
            <DateRangePicker date={dateRange} setDate={setDateRange} />
          </div>
          <div className="space-y-8">
            <AdCampaignPerformance startDate={dateRange?.from} endDate={dateRange?.to} />
            <SubscriptionPerformance startDate={dateRange?.from} endDate={dateRange?.to} />
            <RevenuePerArticle startDate={dateRange?.from} endDate={dateRange?.to} />
          </div>
        </TabsContent>
        <TabsContent value="news-list">
          <NewsList />
        </TabsContent>
        <TabsContent value="image-gallery">
          <ImageGallery />
        </TabsContent>
        <TabsContent value="ad-list">
          <AdList />
        </TabsContent>
        <TabsContent value="ad-info">
          <AdInfoDisplay />
        </TabsContent>
        <TabsContent value="ad-inquiry-list">
          <AdInquiryList />
        </TabsContent>
        <TabsContent value="contact-inquiry-list">
          <ContactInquiryList />
        </TabsContent>
        <TabsContent value="infographic-list">
          <InfographicList />
        </TabsContent>
        <TabsContent value="photo-list">
          <PhotoList />
        </TabsContent>
        <TabsContent value="video-list">
          <VideoList />
        </TabsContent>
        <TabsContent value="comment-list">
          <CommentList />
        </TabsContent>
        <TabsContent value="quick-links">
          <QuickLinkList />
        </TabsContent>
        <TabsContent value="contact-info">
          <ContactInfoList />
        </TabsContent>
        <TabsContent value="about-us">
          <AboutUsList />
        </TabsContent>
        <TabsContent value="redaksi">
          <RedaksiList />
        </TabsContent>
        <TabsContent value="pedoman-media-siber">
          <PedomanMediaSiberList />
        </TabsContent>
        <TabsContent value="user-list">
          <UserList />
        </TabsContent>
        <TabsContent value="trending-issues">
          <div className="mb-6 flex justify-end items-center print:hidden">
            <DateRangePicker date={dateRange} setDate={setDateRange} />
          </div>
          <TrendingIssuesSection startDate={dateRange?.from} endDate={dateRange?.to} />
        </TabsContent>
      </Tabs>
    </div>
  );
}