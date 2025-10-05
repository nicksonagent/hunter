import { DashboardData } from '@/types';

export const mockDashboardData: DashboardData = {
  totalCalls: 1247,
  appointmentsBooked: 186,
  whatsappSent: 892,
  unknowns: 234,
  notInterested: 567,
  voicemail: 89,
  toRemove: 45,
  totalCallDuration: {
    hours: 124,
    minutes: 37
  }
};

export const mockChartData = [
  { name: 'Appointments Booked', value: 186, color: '#10b981' },
  { name: 'WhatsApp Sent', value: 892, color: '#3b82f6' },
  { name: 'Not Interested', value: 567, color: '#ef4444' },
  { name: 'Unknowns', value: 234, color: '#f59e0b' },
  { name: 'Voicemail', value: 89, color: '#8b5cf6' },
  { name: 'To Remove', value: 45, color: '#6b7280' }
];

export const mockTimeSeriesData = [
  { date: '2024-01-01', calls: 45, appointments: 8 },
  { date: '2024-01-02', calls: 52, appointments: 12 },
  { date: '2024-01-03', calls: 38, appointments: 6 },
  { date: '2024-01-04', calls: 67, appointments: 15 },
  { date: '2024-01-05', calls: 49, appointments: 9 },
  { date: '2024-01-06', calls: 73, appointments: 18 },
  { date: '2024-01-07', calls: 61, appointments: 14 }
];
