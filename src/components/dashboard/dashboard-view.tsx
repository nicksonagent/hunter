'use client';

import { useState, useEffect } from 'react';
import { DashboardData } from '@/types';
import { MetricCard } from '@/components/dashboard/metric-card';
import { StatsChart } from '@/components/dashboard/stats-chart';
import { TimeSeriesChart } from '@/components/dashboard/time-series-chart';
import { Header } from '@/components/dashboard/header';
import { mockChartData, mockTimeSeriesData } from '@/lib/mockData';
import { 
  Phone, 
  Calendar, 
  MessageCircle, 
  HelpCircle, 
  XCircle, 
  Voicemail, 
  Trash2,
  Clock 
} from 'lucide-react';

interface DashboardViewProps {
  onLogout: () => void;
  userEmail?: string;
}

export function DashboardView({ onLogout, userEmail }: DashboardViewProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/dashboard');
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }
        const dashboardData = await response.json();
        setData(dashboardData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Refresh data every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onLogout={onLogout} userEmail={userEmail} />
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center h-96">
            <div className="text-lg text-muted-foreground">Loading dashboard...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background">
        <Header onLogout={onLogout} userEmail={userEmail} />
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center h-96">
            <div className="text-lg text-destructive">
              Error loading dashboard: {error || 'No data available'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const formatDuration = (hours: number, minutes: number) => {
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onLogout={onLogout} userEmail={userEmail} />
      
      <main className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your call center performance and metrics
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <MetricCard
            title="Total Calls"
            value={data.totalCalls}
            icon={Phone}
            color="text-blue-600"
          />
          <MetricCard
            title="Appointments Booked"
            value={data.appointmentsBooked}
            icon={Calendar}
            color="text-green-600"
          />
          <MetricCard
            title="WhatsApp Sent"
            value={data.whatsappSent}
            icon={MessageCircle}
            color="text-blue-500"
          />
          <MetricCard
            title="Total Call Duration"
            value={formatDuration(data.totalCallDuration.hours, data.totalCallDuration.minutes)}
            icon={Clock}
            color="text-purple-600"
          />
        </div>

        {/* Secondary Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <MetricCard
            title="Unknowns"
            value={data.unknowns}
            icon={HelpCircle}
            color="text-yellow-600"
          />
          <MetricCard
            title="Not Interested"
            value={data.notInterested}
            icon={XCircle}
            color="text-red-600"
          />
          <MetricCard
            title="Voicemail"
            value={data.voicemail}
            icon={Voicemail}
            color="text-indigo-600"
          />
          <MetricCard
            title="To Remove"
            value={data.toRemove}
            icon={Trash2}
            color="text-gray-600"
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <StatsChart
            data={mockChartData}
            title="Call Outcomes Distribution"
            description="Breakdown of call results and outcomes"
          />
          
          <TimeSeriesChart
            data={mockTimeSeriesData}
            title="Daily Performance Trend"
            description="Calls and appointments over the last 7 days"
          />
        </div>
      </main>
    </div>
  );
}
