import { NextResponse } from 'next/server';
import { AirtableService } from '@/lib/airtable';

export async function GET() {
  try {
    const airtableService = AirtableService.getInstance();
    const data = await airtableService.getDashboardData();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
