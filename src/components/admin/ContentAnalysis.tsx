"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Edit, Trash2 } from 'lucide-react';
import { exportToCsv, exportToPdf } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ContentAnalysisForm } from '@/components/admin/ContentAnalysisForm'; // Import ContentAnalysisForm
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

interface ContentAnalysisProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean; // New prop to hide export buttons
}

export function ContentAnalysis({ startDate, endDate, hideExportButtons = false }: ContentAnalysisProps) {
  const { profile, loading: authLoading } = useAuth();
  const { contentAnalysis, loading, error, refetch } = useAdminMetrics({ startDate, endDate });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMetric, setEditingMetric] = useState<any | undefined>(undefined); // State for editing

  const handleAddMetric = () => {
    setEditingMetric(undefined);
    setIsDialogOpen(true);
  };

  const handleEditMetric = (metric: any) => {
    setEditingMetric(metric);
    setIsDialogOpen(true);
  };

  const handleDeleteMetric = async (id: string) => {
    if (!profile || profile.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus metrik.');
      return;
    }
    try {
      const { error } = await supabase
        .from('content_analysis_metrics')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Metrik analisis konten berhasil dihapus!');
      refetch();
    } catch (err: any) {
      console.error('Error deleting content analysis metric:', err.message);
      toast.error(`Gagal menghapus metrik analisis konten: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch(); // Refetch data to update charts
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!contentAnalysis || contentAnalysis.length === 0) return <div className="text-center py-8 text-gray-500">Tidak ada data analisis konten untuk rentang ini.</div>;

  // Only show full dashboard if user is admin
  if (profile && profile.role !== 'admin') {
    return null;
  }

  // Aggregate visits_per_category for the entire period for the pie chart
  const aggregatedVisitsPerCategory = contentAnalysis.reduce((acc, current) => {
    current.visits_per_category?.forEach(category => {
      const existing = acc.find(item => item.name === category.name);
      if (existing) {
        existing.value += category.value;
      } else {
        acc.push({ ...category });
      }
    });
    return acc;
  }, [] as { name: string; value: number }[]);

  const totalVisits = aggregatedVisitsPerCategory.reduce((sum, entry) => sum + entry.value, 0);
  const pieColors = ['#FFBB28', '#00C49F', '#0088FE', '#FF8042', '#A28DFF', '#8884d8', '#82ca9d'];

  // Prepare data for trend charts
  const trendData = contentAnalysis
    .map(metric => ({
      id: metric.id, // Include ID for editing/deleting
      date: format(parseISO(metric.created_at), 'yyyy-MM-dd', { locale: localeId }),
      engagement_rate: metric.engagement_rate,
      video_views: metric.video_views,
      created_at: metric.created_at, // Pass original created_at for initialData
      visits_per_category: metric.visits_per_category, // Pass for editing
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleExportContentAnalysisCsv = () => {
    exportToCsv('content_analysis_metrics.csv', trendData);
  };

  const handleExportContentAnalysisPdf = () => {
    exportToPdf('engagement-rate-content', 'engagement_rate_metrics.pdf');
  };

  const handleExportVideoViewsPdf = () => {
    exportToPdf('video-views-content', 'video_views_metrics.pdf');
  };

  const handleExportVisitsByCategoryCsv = () => {
    exportToCsv('visits_by_category.csv', aggregatedVisitsPerCategory);
  };

  const handleExportVisitsByCategoryPdf = () => {
    exportToPdf('visits-by-category-content', 'visits_by_category.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:block print:space-y-6"> {/* Added print styles */}
      {/* Engagement Rate Trend Card */}
      <Card className="shadow-lg md:col-span-1 print:shadow-none print:border-0"> {/* Added print styles */}
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Tingkat Keterlibatan</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportContentAnalysisCsv} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportContentAnalysisPdf} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddMetric} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="engagement-rate-content">
          <div className="h-60 w-full print:h-48"> {/* Adjusted height for print */}
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                <Legend />
                <Line type="monotone" dataKey="engagement_rate" stroke="#ff7300" activeDot={{ r: 8 }} name="Engagement Rate (%)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {trendData.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Engagement Rate (%)</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tayangan Video</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {trendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.engagement_rate?.toFixed(1) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.video_views?.toLocaleString() || 'N/A'}</td>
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus metrik analisis konten untuk tanggal {metric.date} secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteMetric(metric.id)}>Hapus</AlertDialogAction>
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

      {/* Video Views Trend Card */}
      <Card className="shadow-lg md:col-span-1 print:shadow-none print:border-0"> {/* Added print styles */}
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Tayangan Video</CardTitle>
          {!hideExportButtons && (
            <Button variant="outline" size="sm" onClick={handleExportVideoViewsPdf} disabled={trendData.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          )}
        </CardHeader>
        <CardContent id="video-views-content">
          <div className="h-60 w-full print:h-48"> {/* Adjusted height for print */}
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value: number) => `${(value / 1000000).toFixed(1)} Juta`} />
                <Tooltip formatter={(value: number) => `${(value / 1000000).toFixed(1)} Juta`} />
                <Legend />
                <Line type="monotone" dataKey="video_views" stroke="#ff0000" activeDot={{ r: 8 }} name="Tayangan Video" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Visits Per Category Pie Chart Card */}
      <Card className="shadow-lg md:col-span-1 print:shadow-none print:border-0"> {/* Added print styles */}
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Kunjungan per Kategori</CardTitle>
          {!hideExportButtons && (
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={handleExportVisitsByCategoryCsv} disabled={aggregatedVisitsPerCategory.length === 0}>
                <Download className="mr-2 h-4 w-4" /> Ekspor CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportVisitsByCategoryPdf} disabled={aggregatedVisitsPerCategory.length === 0}>
                <Download className="mr-2 h-4 w-4" /> Ekspor PDF
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent id="visits-by-category-content">
          <div className="h-60 w-full flex items-center justify-center print:h-48"> {/* Adjusted height for print */}
            {aggregatedVisitsPerCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={aggregatedVisitsPerCategory}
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
                      // Only show label if value is greater than 0 and percentage is above a threshold (e.g., 10%)
                      if (value === 0 || percent * 100 < 10) return null; 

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
                    {aggregatedVisitsPerCategory.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={pieColors[idx % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${(Number(value) / totalVisits * 100).toFixed(1)}%`, name]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">Tidak ada data kategori.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingMetric ? 'Edit Metrik Analisis Konten' : 'Tambah Metrik Analisis Konten Baru'}</DialogTitle>
            <DialogDescription>
              {editingMetric ? 'Perbarui detail metrik analisis konten.' : 'Isi detail untuk menambahkan metrik analisis konten baru.'}
            </DialogDescription>
          </DialogHeader>
          <ContentAnalysisForm onSuccess={handleFormSuccess} initialData={editingMetric} />
        </DialogContent>
      </Dialog>
    </div>
  );
}