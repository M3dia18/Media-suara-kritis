"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useSocialMediaMetrics } from '@/hooks/use-social-media-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Edit, Trash2, Users, MessageSquare, Share2, Heart, MousePointerClick, Smile, Frown, Meh } from 'lucide-react';
import { exportToCsv, exportToPdf } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SocialMediaMetricsForm } from '@/components/admin/SocialMediaMetricsForm';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SocialMediaDashboardProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function SocialMediaDashboard({ startDate, endDate, hideExportButtons = false }: SocialMediaDashboardProps) {
  const { profile, loading: authLoading } = useAuth();
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const { metrics, loading, error, refetch } = useSocialMediaMetrics({
    startDate,
    endDate,
    platform: selectedPlatform === 'all' ? undefined : selectedPlatform,
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMetric, setEditingMetric] = useState<any | undefined>(undefined);

  const handleAddMetric = () => {
    setEditingMetric(undefined);
    setIsDialogOpen(true);
  };

  const handleEditMetric = (metric: any) => {
    setEditingMetric(metric);
    setIsDialogOpen(true);
  };

  const handleDeleteMetric = async (id: string, platform: string, date: string) => {
    if (!profile || profile.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus metrik.');
      return;
    }
    try {
      const { error } = await supabase
        .from('social_media_metrics')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success(`Metrik media sosial untuk ${platform} pada ${date} berhasil dihapus!`);
      refetch();
    } catch (err: any) {
      console.error('Error deleting social media metric:', err.message);
      toast.error(`Gagal menghapus metrik media sosial: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch();
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  if (profile && profile.role !== 'admin') {
    return null;
  }

  const platforms = [...new Set(metrics.map(m => m.platform))];
  const allPlatforms = ['all', ...platforms];

  const trendData = metrics
    .map(metric => ({
      id: metric.id,
      date: format(parseISO(metric.metric_date), 'yyyy-MM-dd', { locale: localeId }),
      platform: metric.platform,
      likes_count: metric.likes_count,
      comments_count: metric.comments_count,
      shares_count: metric.shares_count,
      clicks_count: metric.clicks_count,
      follower_count: metric.follower_count,
      sentiment_score: metric.sentiment_score,
      positive_mentions: metric.positive_mentions,
      negative_mentions: metric.negative_mentions,
      neutral_mentions: metric.neutral_mentions,
      created_at: metric.created_at, // Pass original created_at for initialData
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Aggregate data for overall sentiment and engagement pie charts
  const aggregatedSentiment = metrics.reduce((acc, current) => {
    acc.positive += current.positive_mentions || 0;
    acc.negative += current.negative_mentions || 0;
    acc.neutral += current.neutral_mentions || 0;
    return acc;
  }, { positive: 0, negative: 0, neutral: 0 });

  const sentimentPieData = [
    { name: 'Positif', value: aggregatedSentiment.positive, color: '#00C49F' },
    { name: 'Negatif', value: aggregatedSentiment.negative, color: '#FF8042' },
    { name: 'Netral', value: aggregatedSentiment.neutral, color: '#FFBB28' },
  ];
  const totalMentions = sentimentPieData.reduce((sum, entry) => sum + entry.value, 0);

  const aggregatedEngagement = metrics.reduce((acc, current) => {
    acc.likes += current.likes_count || 0;
    acc.comments += current.comments_count || 0;
    acc.shares += current.shares_count || 0;
    acc.clicks += current.clicks_count || 0;
    return acc;
  }, { likes: 0, comments: 0, shares: 0, clicks: 0 });

  const engagementPieData = [
    { name: 'Suka', value: aggregatedEngagement.likes, color: '#0088FE' },
    { name: 'Komentar', value: aggregatedEngagement.comments, color: '#82ca9d' },
    { name: 'Bagikan', value: aggregatedEngagement.shares, color: '#FFBB28' },
    { name: 'Klik', value: aggregatedEngagement.clicks, color: '#FF8042' },
  ];
  const totalEngagement = engagementPieData.reduce((sum, entry) => sum + entry.value, 0);

  const handleExportCsv = () => {
    exportToCsv('social_media_metrics.csv', trendData);
  };

  const handleExportPdf = () => {
    exportToPdf('social-media-dashboard-content', 'social_media_dashboard.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:block print:space-y-6">
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Dashboard Media Sosial</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportPdf} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddMetric} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="social-media-dashboard-content">
          <div className="mb-6 flex items-center space-x-4">
            <span className="text-gray-700 font-medium">Filter Platform:</span>
            <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Semua Platform" />
              </SelectTrigger>
              <SelectContent>
                {allPlatforms.map(platform => (
                  <SelectItem key={platform} value={platform}>
                    {platform === 'all' ? 'Semua Platform' : platform}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Engagement Trend */}
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Tren Keterlibatan</h3>
          <div className="h-60 w-full mb-8 print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="likes_count" stroke="#8884d8" name="Suka" />
                <Line type="monotone" dataKey="comments_count" stroke="#82ca9d" name="Komentar" />
                <Line type="monotone" dataKey="shares_count" stroke="#ffc658" name="Bagikan" />
                <Line type="monotone" dataKey="clicks_count" stroke="#ff7300" name="Klik" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Follower Growth Trend */}
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Tren Pertumbuhan Pengikut</h3>
          <div className="h-60 w-full mb-8 print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="follower_count" stroke="#42a5f5" name="Jumlah Pengikut" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Engagement Distribution Pie Chart */}
            <Card className="shadow-sm print:shadow-none print:border-0">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900 print:text-base">Distribusi Keterlibatan</CardTitle>
              </CardHeader>
              <CardContent className="h-60 w-full flex items-center justify-center print:h-48">
                {totalEngagement > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={engagementPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        fill="#8884d8"
                        paddingAngle={0}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        labelLine={false}
                        label={({ cx, cy, midAngle, outerRadius, percent, name, value }) => {
                          if (value === 0 || percent * 100 < 5) return null;
                          const RADIAN = Math.PI / 180;
                          const radius = outerRadius + 10;
                          const x = cx + radius * Math.cos(-midAngle * RADIAN);
                          const y = cy + radius * Math.sin(-midAngle * RADIAN);
                          return (
                            <text
                              x={x}
                              y={y}
                              fill="#333"
                              textAnchor={x > cx ? 'start' : 'end'}
                              dominantBaseline="central"
                              className="text-xs font-semibold"
                            >
                              {`${name} ${(percent * 100).toFixed(1)}%`}
                            </text>
                          );
                        }}
                      >
                        {engagementPieData.map((entry, idx) => (
                          <Cell key={`cell-engagement-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${(Number(value) / totalEngagement * 100).toFixed(1)}%`, name]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-sm">Tidak ada data keterlibatan.</p>
                )}
              </CardContent>
            </Card>

            {/* Sentiment Distribution Pie Chart */}
            <Card className="shadow-sm print:shadow-none print:border-0">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900 print:text-base">Distribusi Sentimen</CardTitle>
              </CardHeader>
              <CardContent className="h-60 w-full flex items-center justify-center print:h-48">
                {totalMentions > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sentimentPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        fill="#8884d8"
                        paddingAngle={0}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        labelLine={false}
                        label={({ cx, cy, midAngle, outerRadius, percent, name, value }) => {
                          if (value === 0 || percent * 100 < 5) return null;
                          const RADIAN = Math.PI / 180;
                          const radius = outerRadius + 10;
                          const x = cx + radius * Math.cos(-midAngle * RADIAN);
                          const y = cy + radius * Math.sin(-midAngle * RADIAN);
                          return (
                            <text
                              x={x}
                              y={y}
                              fill="#333"
                              textAnchor={x > cx ? 'start' : 'end'}
                              dominantBaseline="central"
                              className="text-xs font-semibold"
                            >
                              {`${name} ${(percent * 100).toFixed(1)}%`}
                            </text>
                          );
                        }}
                      >
                        {sentimentPieData.map((entry, idx) => (
                          <Cell key={`cell-sentiment-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${(Number(value) / totalMentions * 100).toFixed(1)}%`, name]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-sm">Tidak ada data sentimen.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Data Detail Table */}
          {trendData.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail Metrik Media Sosial</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Platform</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Suka</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Komentar</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bagikan</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Klik</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pengikut</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sentimen</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Positif</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Negatif</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Netral</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {trendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.platform}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.likes_count?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.comments_count?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.shares_count?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.clicks_count?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.follower_count?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.sentiment_score?.toFixed(2) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.positive_mentions?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.negative_mentions?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.neutral_mentions?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button variant="ghost" size="icon" onClick={() => handleEditMetric(metric)} className="mr-2">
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus metrik media sosial untuk {metric.platform} pada tanggal {metric.date} secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteMetric(metric.id, metric.platform, metric.date)}>Hapus</AlertDialogAction>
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingMetric ? 'Edit Metrik Media Sosial' : 'Tambah Metrik Media Sosial Baru'}</DialogTitle>
            <DialogDescription>
              {editingMetric ? 'Perbarui detail metrik media sosial.' : 'Isi detail untuk menambahkan metrik media sosial baru.'}
            </DialogDescription>
          </DialogHeader>
          <SocialMediaMetricsForm onSuccess={handleFormSuccess} initialData={editingMetric} />
        </DialogContent>
      </Dialog>
    </div>
  );
}