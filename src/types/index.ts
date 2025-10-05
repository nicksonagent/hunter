export interface DashboardData {
  totalCalls: number;
  appointmentsBooked: number;
  whatsappSent: number;
  unknowns: number;
  notInterested: number;
  voicemail: number;
  toRemove: number;
  totalCallDuration: {
    hours: number;
    minutes: number;
  };
}

export interface ChartData {
  name: string;
  value: number;
  color: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

export interface LoginCredentials {
  email: string;
  password: string;
}
