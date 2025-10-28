"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Edit, Trash2, Search, Link as LinkIcon, HeartCrack, Gauge } from 'lucide-react';
import { exportToCsv, exportToPdf } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { KeywordRankingForm } from '@/components/admin/KeywordRankingForm';
import { SiteHealthForm } from '@/components/admin/SiteHealthForm';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SEODashboardProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function SEODashboard({ startDate, endDate, hideExportButtons = false }: SEODashboardProps) {
  const { profile, loading: authLoading } = useAuth();
  const { keywordRankings, siteHealthMetrics, trafficSources, loading, error, refetch } = useAdminMetrics({ startDate, endDate });

  const [isKeywordRankingDialogOpen, setIsKeywordRankingDialogOpen] = useState(false);
  const [editingKeywordRanking, setEditingKeywordRanking] = useState<any | undefined>(undefined);
  const [isSiteHealthDialogOpen, setIsSiteHealthDialogOpen] = useState(false);
  const [editingSiteHealth, setEditingSiteHealth] = useState<any | undefined>(undefined);

  // Filter states for Keyword Rankings
  const [keywordSearchTerm, setKeywordSearchTerm] = useState('');
  const [selectedSearchEngine, setSelectedSearchEngine] = useState('all');

  const handleAddKeywordRanking = () => {
    setEditingKeywordRanking(undefined);
    setIsKeywordRankingDialogOpen(true);
  };

  const handleEditKeywordRanking = (metric: any) => {
    setEditingKeywordRanking(metric);
    setIsKeywordRankingDialogOpen(true);
  };

  const handleDeleteKeywordRanking = async (id: string, keyword: string, date: string) => {
    if (!profile || profile.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus metrik.');
      return;
    }
    try {
      const { error } = await supabase
        .from('keyword_rankings')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success(`Peringkat kata kunci untuk "${keyword}" pada ${date} berhasil dihapus!`);
      refetch();
    } catch (err: any) {
      console.error('Error deleting keyword ranking:', err.message);
      toast.error(`Gagal menghapus peringkat kata kunci: ${err.message}`);
    }
  };

  const handleKeywordRankingFormSuccess = () => {
    setIsKeywordRankingDialogOpen(false);
    refetch();
  };

  const handleAddSiteHealth = () => {
    setEditingSiteHealth(undefined);
    setIsSiteHealthDialogOpen(true);
  };

  const handleEditSiteHealth = (metric: any) => {
    setEditingSiteHealth(metric);
    setIsSiteHealthDialogOpen(true);
  };

  const handleDeleteSiteHealth = async (id: string, date: string) => {
    if (!profile || profile.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus metrik.');
      return;
    }
    try {
      const { error } = await supabase
        .from('site_health_metrics')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success(`Metrik kesehatan situs pada ${date} berhasil dihapus!`);
      refetch();
    } catch (err: any) {
      console.error('Error deleting site health metric:', err.message);
      toast.error(`Gagal menghapus metrik kesehatan situs: ${err.message}`);
    }
  };

  const handleSiteHealthFormSuccess = () => {
    setIsSiteHealthDialogOpen(false);
    refetch();
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  if (profile && profile.role !== 'admin') {
    return null;
  }

  // Prepare data for Keyword Rankings trend
  const keywordRankingsTrendData = keywordRankings
    .filter(item =>
      (keywordSearchTerm === '' || item.keyword.toLowerCase().includes(keywordSearchTerm.toLowerCase())) &&
      (selectedSearchEngine === 'all' || item.search_engine === selectedSearchEngine)
    )
    .map(metric => ({
      id: metric.id,
      date: format(parseISO(metric.metric_date), 'yyyy-MM-dd', { locale: localeId }),
      keyword: metric.keyword,
      rank: metric.rank,
      url: metric.url,
      search_engine: metric.search_engine,
      created_at: metric.created_at,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Prepare data for Organic Traffic trend
  const organicTrafficTrendData = trafficSources
    .filter(source => source.source_name === 'Organic Search')
    .map(metric => ({
      id: metric.id,
      date: format(parseISO(metric.metric_date), 'yyyy-MM-dd', { locale: localeId }),
      visits_count: metric.visits_count,
      created_at: metric.created_at,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Prepare data for Site Health trend
  const siteHealthTrendData = siteHealthMetrics
    .map(metric => ({
      id: metric.id,
      date: format(parseISO(metric.metric_date), 'yyyy-MM-dd', { locale: localeId }),
      broken_links_count: metric.broken_links_count,
      page_load_speed_seconds: metric.page_load_speed_seconds,
      created_at: metric.created_at,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleExportKeywordRankingsCsv = () => {
    exportToCsv('keyword_rankings.csv', keywordRankingsTrendData);
  };

  const handleExportKeywordRankingsPdf = () => {
    exportToPdf('keyword-rankings-content', 'keyword_rankings.pdf');
  };

  const handleExportOrganicTrafficCsv = () => {
    exportToCsv('organic_traffic.csv', organicTrafficTrendData);
  };

  const handleExportOrganicTrafficPdf = () => {
    exportToPdf('organic-traffic-content', 'organic_traffic.pdf');
  };

  const handleExportSiteHealthCsv = () => {
    exportToCsv('site_health_metrics.csv', siteHealthTrendData);
  };

  const handleExportSiteHealthPdf = () => {
    exportToPdf('site-health-content', 'site_health_metrics.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:block print:space-y-6">
      {/* Keyword Rankings Trend Card */}
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Peringkat Kata Kunci</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportKeywordRankingsCsv} disabled={keywordRankingsTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportKeywordRankingsPdf} disabled={keywordRankingsTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddKeywordRanking} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="keyword-rankings-content">
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <div className="relative flex-grow max-w-sm">
              <Input
                placeholder="Cari kata kunci..."
                value={keywordSearchTerm}
                onChange={(e) => setKeywordSearchTerm(e.target.value)}
                className="pl-8"
              />
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            </div>
            <Select value={selectedSearchEngine} onValueChange={setSelectedSearchEngine}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Semua Mesin Pencari" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Mesin Pencari</SelectItem>
                <SelectItem value="Google">Google</SelectItem>
                <SelectItem value="Bing">Bing</SelectItem>
                <SelectItem value="DuckDuckGo">DuckDuckGo</SelectItem>
                <SelectItem value="Other">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="h-60 w-full mb-8 print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={keywordRankingsTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis reversed={true} domain={[1, 'auto']} /> {/* Ranks are better when lower */}
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="rank" stroke="#8884d8" activeDot={{ r: 8 }} name="Peringkat" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {keywordRankingsTrendData.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail Peringkat Kata Kunci</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kata Kunci</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peringkat</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">URL</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mesin Pencari</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {keywordRankingsTrendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.keyword}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.rank}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {metric.url ? (
                          <a href={metric.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center">
                            <LinkIcon className="h-4 w-4 mr-1" /> Kunjungi
                          </a>
                        ) : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.search_engine}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button variant="ghost" size="icon" onClick={() => handleEditKeywordRanking(metric)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus peringkat kata kunci "{metric.keyword}" pada tanggal {metric.date} secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteKeywordRanking(metric.id, metric.keyword, metric.date)}>Hapus</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Organic Traffic Trend Card */}
      <Card className="shadow-lg md:col-span-1 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Trafik Organik</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportOrganicTrafficCsv} disabled={organicTrafficTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportOrganicTrafficPdf} disabled={organicTrafficTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent id="organic-traffic-content">
          <div className="h-60 w-full mb-8 print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={organicTrafficTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="visits_count" stroke="#00C49F" activeDot={{ r: 8 }} name="Jumlah Kunjungan" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {organicTrafficTrendData.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail Trafik Organik</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah Kunjungan</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {organicTrafficTrendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.visits_count?.toLocaleString() || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Site Health Metrics Card */}
      <Card className="shadow-lg md:col-span-2 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Metrik Kesehatan Situs</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportSiteHealthCsv} disabled={siteHealthTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportSiteHealthPdf} disabled={siteHealthTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddSiteHealth} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="site-health-content">
          <div className="h-60 w-full mb-8 print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={siteHealthTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" label={{ value: 'Tautan Rusak', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Kecepatan Muat (detik)', angle: 90, position: 'insideRight' }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="broken_links_count" stroke="#FFBB28" activeDot={{ r: 8 }} name="Tautan Rusak" />
                <Line yAxisId="right" type="monotone" dataKey="page_load_speed_seconds" stroke="#FF8042" activeDot={{ r: 8 }} name="Kecepatan Muat (detik)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {siteHealthTrendData.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail Kesehatan Situs</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tautan Rusak</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kecepatan Muat (detik)</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {siteHealthTrendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.broken_links_count?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.page_load_speed_seconds?.toFixed(2) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button variant="ghost" size="icon" onClick={() => handleEditSiteHealth(metric)} className="mr-2">
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus metrik kesehatan situs pada tanggal {metric.date} secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteSiteHealth(metric.id, metric.date)}>Hapus</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isKeywordRankingDialogOpen} onOpenChange={setIsKeywordRankingDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingKeywordRanking ? 'Edit Peringkat Kata Kunci' : 'Tambah Peringkat Kata Kunci Baru'}</DialogTitle>
            <DialogDescription>
              {editingKeywordRanking ? 'Perbarui detail peringkat kata kunci.' : 'Isi detail untuk menambahkan peringkat kata kunci baru.'}
            </DialogDescription>
          </DialogHeader>
          <KeywordRankingForm onSuccess={handleKeywordRankingFormSuccess} initialData={editingKeywordRanking} />
        </DialogContent>
      </Dialog>

      <Dialog open={isSiteHealthDialogOpen} onOpenChange={setIsSiteHealthDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingSiteHealth ? 'Edit Metrik Kesehatan Situs' : 'Tambah Metrik Kesehatan Situs Baru'}</DialogTitle>
            <DialogDescription>
              {editingSiteHealth ? 'Perbarui detail metrik kesehatan situs.' : 'Isi detail untuk menambahkan metrik kesehatan situs baru.'}
            </DialogDescription>
          </DialogHeader>
          <SiteHealthForm onSuccess={handleSiteHealthFormSuccess} initialData={editingSiteHealth} />
        </DialogContent>
      </Dialog>
    </div>
  );
}