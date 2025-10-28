"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'; // Removed LineChart, Line, XAxis, YAxis, CartesianGrid, Legend
import { useAdminMetrics } from '@/hooks/use-admin-metrics';
import { useAuth } from '@/hooks/use-auth';
import { format, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { exportToCsv, exportToPdf } from '@/lib/utils';

interface AdminDashboardProps {
  startDate?: Date | null;
  endDate?: Date | null;
  hideExportButtons?: boolean; // New prop to hide export buttons
}

export function AdminDashboard({ startDate, endDate, hideExportButtons = false }: AdminDashboardProps) {
  const { profile, loading: authLoading } = useAuth();
  const { dashboardStats, loading, error } = useAdminMetrics({ startDate, endDate }); // Removed webPerformance

  if (authLoading || loading) return <div className="text-center py-8">Memuat data...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  if (!dashboardStats) return <div className="text-center py-8 text-gray-500">Tidak ada data dashboard.</div>;

  // Only show full dashboard if user is admin
  if (profile && profile.role !== 'admin') {
    return <div className="text-center py-8 text-gray-500">Anda tidak memiliki izin untuk melihat dashboard ini.</div>;
  }

  const data = [
    { name: 'Berita', value: dashboardStats.total_news, color: '#0088FE' },
    { name: 'Komentar', value: dashboardStats.total_comments, color: '#00C49F' },
    { name: 'Dilihat', value: dashboardStats.total_views, color: '#FFBB28' },
  ];

  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  const handleExportSummaryCsv = () => {
    const exportData = [
      { Metric: 'Total Berita', Value: dashboardStats.total_news },
      { Metric: 'Total Komentar', Value: dashboardStats.total_comments },
      { Metric: 'Total Dilihat', Value: dashboardStats.total_views },
    ];
    exportToCsv('dashboard_summary.csv', exportData);
  };

  const handleExportSummaryPdf = () => {
    exportToPdf('dashboard-summary-content', 'dashboard_summary.pdf');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:block print:space-y-6"> {/* Added print styles */}
      {/* Pie Charts for Total Stats */}
      <div id="dashboard-summary-content" className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:col-span-2 print:grid-cols-3 print:gap-4"> {/* Added print styles */}
        {data.map((item, index) => {
          const percentage = total > 0 ? (item.value / total * 100).toFixed(1) : '0.0';

          const pieData = [
            { name: item.name, value: item.value, color: item.color },
            { name: 'Sisa', value: total - item.value, color: '#E0E0E0' },
          ];

          return (
            <Card key={index} className="shadow-lg print:shadow-none print:border-0"> {/* Added print styles */}
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900 print:text-lg">{`Jumlah ${item.name}`}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-extrabold text-blue-700 mb-2 print:text-3xl">
                  {item.value}
                </div>
                <p className="text-gray-600 text-sm print:text-xs">
                  {percentage}% dari total
                </p>
                <div className="h-40 w-full mt-4 flex items-center justify-center print:h-32"> {/* Adjusted height for print */}
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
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
                        label={({ cx, cy, midAngle, outerRadius, percent, name }) => {
                          if (name === 'Sisa') return null;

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
                              {`${(percent * 100).toFixed(1)}%`}
                            </text>
                          );
                        }}
                      >
                        {pieData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${(Number(value) / total * 100).toFixed(1)}%`, name === 'Sisa' ? 'Sisa' : item.name]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {!hideExportButtons && (
          <div className="col-span-full text-right mt-4 print:hidden"> {/* Hide export buttons in print */}
            <Button variant="outline" size="sm" onClick={handleExportSummaryCsv} disabled={data.length === 0} className="mr-2">
              <Download className="mr-2 h-4 w-4" /> Ekspor Ringkasan CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportSummaryPdf} disabled={data.length === 0}>
              <Download className="mr-2 h-4 w-4" /> Ekspor Ringkasan PDF
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}