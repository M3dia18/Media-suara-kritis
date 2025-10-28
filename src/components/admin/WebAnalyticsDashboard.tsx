"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Edit, Trash2, Users, TrendingUp, Percent, Clock } from 'lucide-react';
import { exportToCsv, exportToPdf } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { WebAnalyticsForm } from '@/components/admin/WebAnalyticsForm';
import { TrafficSourceForm } from '@/components/admin/TrafficSourceForm';
import { PopularArticlesList } from '@/components/admin/PopularArticlesList'; // Import PopularArticlesList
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

interface WebAnalyticsDashboardProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function WebAnalyticsDashboard({ startDate, endDate, hideExportButtons = false }: WebAnalyticsDashboardProps) {
  const { profile, loading: authLoading } = useAuth();
  const { webAnalytics, trafficSources, loading, error, refetch } = useAdminMetrics({ startDate, endDate });
  const [isWebAnalyticsDialogOpen, setIsWebAnalyticsDialogOpen] = useState(false);
  const [editingWebAnalytic, setEditingWebAnalytic] = useState<any | undefined>(undefined);
  const [isTrafficSourceDialogOpen, setIsTrafficSourceDialogOpen] = useState(false);
  const [editingTrafficSource, setEditingTrafficSource] = useState<any | undefined>(undefined);

  const handleAddWebAnalytic = () => {
    setEditingWebAnalytic(undefined);
    setIsWebAnalyticsDialogOpen(true);
  };

  const handleEditWebAnalytic = (metric: any) => {
    setEditingWebAnalytic(metric);
    setIsWebAnalyticsDialogOpen(true);
  };

  const handleDeleteWebAnalytic = async (id: string) => {
    if (!profile || profile.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus metrik.');
      return;
    }
    try {
      const { error } = await supabase
        .from('web_analytics_metrics')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Metrik analitik web berhasil dihapus!');
      refetch();
    } catch (err: any) {
      console.error('Error deleting web analytics metric:', err.message);
      toast.error(`Gagal menghapus metrik analitik web: ${err.message}`);
    }
  };

  const handleWebAnalyticsFormSuccess = () => {
    setIsWebAnalyticsDialogOpen(false);
    refetch();
  };

  const handleAddTrafficSource = () => {
    setEditingTrafficSource(undefined);
    setIsTrafficSourceDialogOpen(true);
  };

  const handleEditTrafficSource = (metric: any) => {
    setEditingTrafficSource(metric);
    setIsTrafficSourceDialogOpen(true);
  };

  const handleDeleteTrafficSource = async (id: string) => {
    if (!profile || profile.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus metrik.');
      return;
    }
    try {
      const { error } = await supabase
        .from('traffic_sources')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Metrik sumber lalu lintas berhasil dihapus!');
      refetch();
    } catch (err: any) {
      console.error('Error deleting traffic source metric:', err.message);
      toast.error(`Gagal menghapus metrik sumber lalu lintas: ${err.message}`);
    }
  };

  const handleTrafficSourceFormSuccess = () => {
    setIsTrafficSourceDialogOpen(false);
    refetch();
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  if (profile && profile.role !== 'admin') {
    return null;
  }

  // Prepare data for Web Analytics trends
  const webAnalyticsTrendData = webAnalytics
    .map(metric => ({
      id: metric.id,
      date: format(parseISO(metric.created_at), 'yyyy-MM-dd', { locale: localeId }),
      total_visitors: metric.total_visitors,
      unique_visitors: metric.unique_visitors,
      bounce_rate: metric.bounce_rate,
      avg_session_duration_seconds: metric.avg_session_duration_seconds,
      created_at: metric.created_at,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Aggregate traffic sources for the pie chart
  const aggregatedTrafficSources = trafficSources.reduce((acc, current) => {
    const existing = acc.find(item => item.name === current.source_name);
    if (existing) {
      existing.value += current.visits_count;
    } else {
      acc.push({ name: current.source_name, value: current.visits_count });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const totalTrafficVisits = aggregatedTrafficSources.reduce((sum, entry) => sum + entry.value, 0);
  const pieColors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#8884d8', '#82ca9d'];

  const handleExportWebAnalyticsCsv = () => {
    exportToCsv('web_analytics_metrics.csv', webAnalyticsTrendData);
  };

  const handleExportWebAnalyticsPdf = () => {
    exportToPdf('web-analytics-content', 'web_analytics_metrics.pdf');
  };

  const handleExportTrafficSourcesCsv = () => {
    exportToCsv('traffic_sources_metrics.csv', aggregatedTrafficSources);
  };

  const handleExportTrafficSourcesPdf = () => {
    exportToPdf('traffic-sources-content', 'traffic_sources_metrics.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:block print:space-y-6">
      {/* Total Visitors & Unique Visitors Trend Card */}
      <Card className="shadow-lg md:col-span-2 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Pengunjung Situs</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportWebAnalyticsCsv} disabled={webAnalyticsTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportWebAnalyticsPdf} disabled={webAnalyticsTrendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddWebAnalytic} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="web-analytics-content">
          <div className="h-60 w-full print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={webAnalyticsTrendData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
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
          {webAnalyticsTrendData.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Pengunjung</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pengunjung Unik</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tingkat Pentalan (%)</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durasi Sesi Rata-rata (detik)</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {webAnalyticsTrendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.total_visitors?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.unique_visitors?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.bounce_rate?.toFixed(1) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.avg_session_duration_seconds?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button variant="ghost" size="icon" onClick={() => handleEditWebAnalytic(metric)} className="mr-2">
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus metrik analitik web untuk tanggal {metric.date} secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteWebAnalytic(metric.id)}>Hapus</AlertDialogAction>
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

      {/* Bounce Rate & Avg Session Duration Trend Card */}
      <Card className="shadow-lg md:col-span-1 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tingkat Pentalan & Durasi Sesi</CardTitle>
          {!hideExportButtons && (
            <Button variant="outline" size="sm" onClick={handleExportWebAnalyticsPdf} disabled={webAnalyticsTrendData.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          )}
        </CardHeader>
        <CardContent id="bounce-session-content">
          <div className="h-60 w-full print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={webAnalyticsTrendData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" label={{ value: 'Tingkat Pentalan (%)', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Durasi Sesi (detik)', angle: 90, position: 'insideRight' }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="bounce_rate" stroke="#ffc658" activeDot={{ r: 8 }} name="Tingkat Pentalan (%)" />
                <Line yAxisId="right" type="monotone" dataKey="avg_session_duration_seconds" stroke="#ff7300" activeDot={{ r: 8 }} name="Durasi Sesi Rata-rata (detik)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Traffic Sources Pie Chart Card */}
      <Card className="shadow-lg md:col-span-1 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Sumber Lalu Lintas</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportTrafficSourcesCsv} disabled={aggregatedTrafficSources.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportTrafficSourcesPdf} disabled={aggregatedTrafficSources.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddTrafficSource} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="traffic-sources-content">
          <div className="h-60 w-full flex items-center justify-center print:h-48">
            {aggregatedTrafficSources.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={aggregatedTrafficSources}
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
                    {aggregatedTrafficSources.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={pieColors[idx % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${(Number(value) / totalTrafficVisits * 100).toFixed(1)}%`, name]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">Tidak ada data sumber lalu lintas.</p>
            )}
          </div>
          {trafficSources.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sumber</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kunjungan</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {trafficSources.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.metric_date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.source_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.visits_count?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button variant="ghost" size="icon" onClick={() => handleEditTrafficSource(metric)} className="mr-2">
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus metrik sumber lalu lintas untuk tanggal {metric.metric_date} dan sumber {metric.source_name} secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteTrafficSource(metric.id)}>Hapus</AlertDialogAction>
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

      {/* Popular Articles List */}
      <div className="md:col-span-full lg:col-span-1 print:col-span-full"> {/* Adjust span as needed */}
        <PopularArticlesList startDate={startDate} endDate={endDate} hideExportButtons={hideExportButtons} />
      </div>

      <Dialog open={isWebAnalyticsDialogOpen} onOpenChange={setIsWebAnalyticsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingWebAnalytic ? 'Edit Metrik Analitik Web' : 'Tambah Metrik Analitik Web Baru'}</DialogTitle>
            <DialogDescription>
              {editingWebAnalytic ? 'Perbarui detail metrik analitik web.' : 'Isi detail untuk menambahkan metrik analitik web baru.'}
            </DialogDescription>
          </DialogHeader>
          <WebAnalyticsForm onSuccess={handleWebAnalyticsFormSuccess} initialData={editingWebAnalytic} />
        </DialogContent>
      </Dialog>

      <Dialog open={isTrafficSourceDialogOpen} onOpenChange={setIsTrafficSourceDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingTrafficSource ? 'Edit Metrik Sumber Lalu Lintas' : 'Tambah Metrik Sumber Lalu Lintas Baru'}</DialogTitle>
            <DialogDescription>
              {editingTrafficSource ? 'Perbarui detail metrik sumber lalu lintas.' : 'Isi detail untuk menambahkan metrik sumber lalu lintas baru.'}
            </DialogDescription>
          </DialogHeader>
          <TrafficSourceForm onSuccess={handleTrafficSourceFormSuccess} initialData={editingTrafficSource} />
        </DialogContent>
      </Dialog>
    </div>
  );
}