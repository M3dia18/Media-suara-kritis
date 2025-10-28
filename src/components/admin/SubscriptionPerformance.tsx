"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Edit, Trash2, Users, DollarSign, Calendar } from 'lucide-react';
import { exportToCsv, exportToPdf } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SubscriptionForm } from '@/components/admin/SubscriptionForm';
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

interface SubscriptionPerformanceProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean;
}

export function SubscriptionPerformance({ startDate, endDate, hideExportButtons = false }: SubscriptionPerformanceProps) {
  const { profile, loading: authLoading } = useAuth();
  const { subscriptions, loading, error, refetch } = useAdminMetrics({ startDate, endDate });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<any | undefined>(undefined);

  const handleAddSubscription = () => {
    setEditingSubscription(undefined);
    setIsDialogOpen(true);
  };

  const handleEditSubscription = (subscription: any) => {
    setEditingSubscription(subscription);
    setIsDialogOpen(true);
  };

  const handleDeleteSubscription = async (id: string, userId: string) => {
    if (!profile || profile.role !== 'admin') {
      toast.error('Anda tidak memiliki izin untuk menghapus langganan.');
      return;
    }
    try {
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success(`Langganan untuk pengguna ${userId} berhasil dihapus!`);
      refetch();
    } catch (err: any) {
      console.error('Error deleting subscription:', err.message);
      toast.error(`Gagal menghapus langganan: ${err.message}`);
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

  const trendData = subscriptions
    .map(sub => ({
      id: sub.id,
      date: format(parseISO(sub.created_at), 'yyyy-MM-dd', { locale: localeId }),
      status: sub.status,
      plan_type: sub.plan_type,
      amount_paid: sub.amount_paid,
      created_at: sub.created_at,
      user_id: sub.user_id,
      start_date: sub.start_date,
      end_date: sub.end_date,
      profiles: sub.profiles,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Aggregate data for charts
  const dailyNewSubscriptions = trendData.reduce((acc, sub) => {
    if (sub.status === 'active' || sub.status === 'trial') {
      const date = sub.date;
      acc[date] = (acc[date] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const dailyCancellations = trendData.reduce((acc, sub) => {
    if (sub.status === 'cancelled') {
      const date = sub.date; // Assuming created_at is when status changed to cancelled
      acc[date] = (acc[date] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const revenueByPlanType = trendData.reduce((acc, sub) => {
    if (sub.status === 'active' && sub.plan_type && sub.amount_paid) {
      acc[sub.plan_type] = (acc[sub.plan_type] || 0) + sub.amount_paid;
    }
    return acc;
  }, {} as Record<string, number>);

  const revenuePieData = Object.keys(revenueByPlanType).map(plan => ({
    name: plan,
    value: revenueByPlanType[plan],
  }));
  const totalRevenue = revenuePieData.reduce((sum, entry) => sum + entry.value, 0);
  const pieColors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#8884d8', '#82ca9d'];

  const chartData = Object.keys(dailyNewSubscriptions).map(date => ({
    date,
    new_subscriptions: dailyNewSubscriptions[date] || 0,
    cancellations: dailyCancellations[date] || 0,
  }));

  const handleExportSubscriptionsCsv = () => {
    exportToCsv('subscriptions_performance.csv', trendData);
  };

  const handleExportSubscriptionsPdf = () => {
    exportToPdf('subscriptions-performance-content', 'subscriptions_performance.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 print:block print:space-y-6">
      <Card className="shadow-lg md:col-span-3 print:shadow-none print:border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">Performa Langganan</CardTitle>
          <div className="flex space-x-2">
            {!hideExportButtons && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportSubscriptionsCsv} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor CSV
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportSubscriptionsPdf} disabled={trendData.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Ekspor PDF
                </Button>
              </>
            )}
            <Button onClick={handleAddSubscription} className="bg-blue-700 hover:bg-blue-800 text-white">
              <PlusCircle className="mr-2 h-4 w-4" /> Tambah Langganan
            </Button>
          </div>
        </CardHeader>
        <CardContent id="subscriptions-performance-content">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Tren Langganan Baru & Pembatalan</h3>
          <div className="h-60 w-full mb-8 print:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="shadow-sm print:shadow-none print:border-0">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900 print:text-base">Pendapatan per Tipe Paket</CardTitle>
              </CardHeader>
              <CardContent className="h-60 w-full flex items-center justify-center print:h-48">
                {totalRevenue > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenuePieData}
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
                        {revenuePieData.map((entry, idx) => (
                          <Cell key={`cell-revenue-${idx}`} fill={pieColors[idx % pieColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${(Number(value)).toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}`, name]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-sm">Tidak ada data pendapatan.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {trendData.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Data Detail Langganan</h4>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Mulai</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pengguna</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipe Paket</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah Dibayar</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Berakhir</th>
                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {trendData.map((sub) => (
                    <tr key={sub.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{format(parseISO(sub.start_date), 'dd MMM yyyy', { locale: localeId })}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {sub.profiles?.first_name || sub.profiles?.email || sub.user_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{sub.status}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sub.plan_type || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sub.amount_paid?.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sub.end_date ? format(parseISO(sub.end_date), 'dd MMM yyyy', { locale: localeId }) : 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button variant="ghost" size="icon" onClick={() => handleEditSubscription(sub)} className="mr-2">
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
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus langganan untuk pengguna {sub.user_id} secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteSubscription(sub.id, sub.user_id)}>Hapus</AlertDialogAction>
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
    </div>
  );
}