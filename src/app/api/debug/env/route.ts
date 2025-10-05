import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    adminEmail: process.env.ADMIN_EMAIL || 'NOT_SET',
    adminPassword: process.env.ADMIN_PASSWORD ? 'SET' : 'NOT_SET',
    nextAuthSecret: process.env.NEXTAUTH_SECRET ? 'SET' : 'NOT_SET',
    nodeEnv: process.env.NODE_ENV,
  });
}
