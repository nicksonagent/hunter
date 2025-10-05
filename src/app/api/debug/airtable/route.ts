import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('Testing Airtable connection...');
    
    const apiKey = process.env.AIRTABLE_API_KEY;
    const baseId = process.env.AIRTABLE_BASE_ID;
    const testingTable = process.env.AIRTABLE_ROUTING_TABLE || 'Testing';
    
    if (!apiKey || !baseId) {
      return NextResponse.json({
        success: false,
        error: 'Missing Airtable credentials',
        config: {
          apiKey: apiKey ? 'SET' : 'NOT_SET',
          baseId: baseId ? 'SET' : 'NOT_SET',
          testingTable,
        }
      });
    }
    
    const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(testingTable)}?maxRecords=3`;
    
    console.log('Making request to:', url);
    console.log('Using API key:', apiKey.substring(0, 10) + '...');
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Airtable API error:', errorText);
      
      return NextResponse.json({
        success: false,
        error: `Airtable API error: ${response.status} ${response.statusText}`,
        details: errorText,
        config: {
          apiKey: apiKey.substring(0, 10) + '...',
          baseId,
          testingTable,
          url,
        }
      });
    }
    
    const data = await response.json();
    console.log('Successfully fetched data:', data);
    
    return NextResponse.json({
      success: true,
      message: 'Successfully connected to Airtable',
      recordCount: data.records?.length || 0,
      sampleRecord: data.records?.[0] || null,
      config: {
        baseId,
        testingTable,
      }
    });
    
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
