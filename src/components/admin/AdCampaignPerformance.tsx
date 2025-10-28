"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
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
import { AdCampaignPerformanceForm } from '@/components/admin/AdCampaignPerformanceForm';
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

interface AdCampaignPerformanceProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean; // New prop to hide export buttons
}

export function AdCampaignPerformance({ startDate, endDate, hideExportButtons = false }: AdCampaignPerformanceProps) {
  const { profile, loading: authLoading } = useAuth();
  const { adCampaignPerformance, loading, error, refetch } = useAdminMetrics({ startDate, endDate });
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
        .from('ad_campaign_performance_metrics')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Metrik performa kampanye iklan berhasil dihapus!');
      refetch();
    } catch (err: any) {
      console.error('Error deleting ad campaign performance metric:', err.message);
      toast.error(`Gagal menghapus metrik performa kampanye iklan: ${err.message}`);
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    refetch(); // Refetch data to update charts
  };

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!adCampaignPerformance || adCampaignPerformance.length === 0) return <div className="text-center py-8 text-gray-500">Tidak ada data performa kampanye iklan untuk rentang ini.</div>;

  // Only show full dashboard if user is admin
  if (profile && profile.role !== 'admin') {
    return null;
  }

  // Prepare data for trend charts
  const trendData = adCampaignPerformance
    .map(metric => ({
      id: metric.id, // Include ID for editing/deleting
      date: format(parseISO(metric.created_at), 'yyyy-MM-dd', { locale: localeId }),
      click_through_rate: metric.click_through_rate,
      conversion_rate: metric.conversion_rate,
      impressions: metric.impressions, // Added
      revenue: metric.revenue, // Added
      created_at: metric.created_at, // Pass original created_at for initialData
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleExportAdCampaignPerformanceCsv = () => {
    exportToCsv('ad_campaign_performance_metrics.csv', trendData);
  };

  const handleExportAdCampaignPerformancePdf = () => {
    exportToPdf('ad-campaign-performance-content', 'ad_campaign_performance_metrics.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:block print:space-y-6">
      <Card className="shadow-lg md:col-span-2 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Tren Performa Kampanye Iklan</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportAdCampaignPerformanceCsv} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportAdCampaignPerformancePdf} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddMetric} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Data
            </Button>
          </div>
        </CardHeader>
        <CardContent id="ad-campaign-performance-content">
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
                <Line type="monotone" dataKey="click_through_rate" stroke="#8884d8" activeDot={{ r: 8 }} name="Tingkat Klik (CTR) (%)" />
                <Line type="monotone" dataKey="conversion_rate" stroke="#82ca9d" activeDot={{ r: 8 }} name="Tingkat Konversi (%)" />
                <Line type="monotone" dataKey="impressions" stroke="#ffc658" activeDot={{ r: 8 }} name="Tayangan" />
                <Line type="monotone" dataKey="revenue" stroke="#ff7300" activeDot={{ r: 8 }} name="Pendapatan" />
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
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tingkat Klik (CTR) (%)</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tingkat Konversi (%)</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tayangan</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pendapatan</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {trendData.map((metric) => (
                    <tr key={metric.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{metric.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.click_through_rate?.toFixed(1) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.conversion_rate?.toFixed(1) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.impressions?.toLocaleString() || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{metric.revenue?.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) || 'N/A'}</td>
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus metrik performa kampanye iklan untuk tanggal {metric.date} secara permanen.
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{editingMetric ? 'Edit Metrik Performa Kampanye Iklan' : 'Tambah Metrik Performa Kampanye Iklan Baru'}</DialogTitle>
            <DialogDescription>
              {editingMetric ? 'Perbarui detail metrik performa kampanye iklan.' : 'Isi detail untuk menambahkan metrik performa kampanye iklan baru.'}
            </DialogDescription>
          </DialogHeader>
          <AdCampaignPerformanceForm onSuccess={handleFormSuccess} initialData={editingMetric} />
        </DialogContent>
      </Dialog>
    </div>
  );
}