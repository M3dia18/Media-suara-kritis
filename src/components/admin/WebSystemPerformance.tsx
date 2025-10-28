"use client";

import React, { useState } from 'react'; // Import useState
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Edit, Trash2 } from 'lucide-react'; // Import PlusCircle, Edit, Trash2
import { exportToCsv, exportToPdf } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { WebPerformanceForm } from '@/components/admin/WebPerformanceForm'; // Import WebPerformanceForm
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

interface WebSystemPerformanceProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function WebSystemPerformance({ startDate, endDate, hideExportButtons = false }: WebSystemPerformanceProps) {
  const { profile, loading: authLoading } = useAuth();
  const { webPerformance, loading, error, refetch } = useAdminMetrics({ startDate, endDate });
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
        .from('web_performance_metrics')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Metrik performa web berhasil dihapus!');
      refetch();
    } catch (err: any) {
      console.error('Error deleting web performance metric:', err.message);
      toast.error(`Gagal menghapus metrik performa web: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch(); // Refetch data to update charts
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;

  // Only show full dashboard if user is admin
  if (profile && profile.role !== 'admin') {
    return null;
  }

  // Prepare data for trend charts
  const trendData = webPerformance
    .map(metric => ({
      id: metric.id, // Include ID for editing/deleting
      date: format(parseISO(metric.created_at), 'yyyy-MM-dd', { locale: localeId }),
      daily_readers_vs_competitors: metric.daily_readers_vs_competitors,
      reach: metric.reach,
      impressions: metric.impressions,
      created_at: metric.created_at, // Pass original created_at for initialData
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleExportWebPerformanceCsv = () => {
    exportToCsv('web_performance_metrics.csv', trendData);
  };

  const handleExportWebPerformancePdf = () => {
    exportToPdf('web-performance-content', 'web_performance_metrics.pdf');
  };

  const handleExportReadersVsCompetitorsPdf = () => {
    exportToPdf('readers-vs-competitors-content', 'readers_vs_competitors_metrics.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:block print:space-y-6">
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Performa Web</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportWebPerformanceCsv} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportWebPerformancePdf} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddMetric} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="web-performance-content">
          <div className="h-60 w-full print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value: number) => `${(value / 1000000).toFixed(1)} Juta`} />
                <Tooltip formatter={(value: number, name: string) => [`${(value / 1000000).toFixed(1)} Juta`, name === 'reach' ? 'Jangkauan' : 'Tayangan']} />
                <Legend />
                <Line type="monotone" dataKey="reach" stroke="#8884d8" activeDot={{ r: 8 }} name="Jangkauan" />
                <Line type="monotone" dataKey="impressions" stroke="#82ca9d" activeDot={{ r: 8 }} name="Tayangan" />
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
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pembaca vs Pesaing (%)</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jangkauan</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tayangan</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {trendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.daily_readers_vs_competitors?.toFixed(1) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.reach?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.impressions?.toLocaleString() || 'N/A'}</td>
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus metrik performa web untuk tanggal {metric.date} secara permanen.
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

      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Pembaca Harian vs Pesaing</CardTitle>
          {!hideExportButtons && (
            <Button variant="outline" size="sm" onClick={handleExportReadersVsCompetitorsPdf} disabled={trendData.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor PDF
            </Button>
          )}
        </CardHeader>
        <CardContent id="readers-vs-competitors-content">
          <div className="h-60 w-full print:h-48">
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
                <Line type="monotone" dataKey="daily_readers_vs_competitors" stroke="#ffc658" activeDot={{ r: 8 }} name="Pembaca vs Pesaing (%)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingMetric ? 'Edit Metrik Performa Web' : 'Tambah Metrik Performa Web Baru'}</DialogTitle>
            <DialogDescription>
              {editingMetric ? 'Perbarui detail metrik performa web.' : 'Isi detail untuk menambahkan metrik performa web baru.'}
            </DialogDescription>
          </DialogHeader>
          <WebPerformanceForm onSuccess={handleFormSuccess} initialData={editingMetric} />
        </DialogContent>
      </Dialog>
    </div>
  );
}