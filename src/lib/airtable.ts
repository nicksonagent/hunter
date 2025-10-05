import Airtable from 'airtable';
import { DashboardData } from '@/types';
import { mockDashboardData } from './mockData';

// Interface definitions for Airtable records
interface RoutingRecord {
  fields: {
    PhoneNumberToCall?: string;
    ScheduledTimeUTC?: string;
    Status?: string;
    AgentID?: string;
    OriginalConversationID?: string;
    FromNumber?: string;
    [key: string]: string | number | boolean | undefined;
  };
}

interface CallbackRecord {
  fields: {
    Status?: 'Scheduled' | 'Completed' | 'Processing' | 'Error';
    PhoneNumber?: string;
    RequestedTime?: string;
    AgentID?: string;
    ConversationID?: string;
    [key: string]: string | number | boolean | undefined;
  };
}

interface CallRecord {
  fields: {
    'Conversation ID'?: string;
    'Timestamp Date'?: string;
    'Calling Number'?: string;
    'Called Number'?: string;
    Status?: string;
    Summary?: string;
    'Full Transcript'?: string;
    'Duration (seconds)'?: number;
    'Agent ID'?: string;
    [key: string]: string | number | boolean | undefined;
  };
}

export class AirtableService {
  private static instance: AirtableService;
  private airtable: Airtable | null = null;
  private base: ReturnType<Airtable['base']> | null = null;
  
  static getInstance(): AirtableService {
    if (!AirtableService.instance) {
      AirtableService.instance = new AirtableService();
    }
    return AirtableService.instance;
  }

  private initializeAirtable() {
    if (!this.airtable && process.env.AIRTABLE_API_KEY) {
      this.airtable = new Airtable({
        apiKey: process.env.AIRTABLE_API_KEY,
      });
      
      if (process.env.AIRTABLE_BASE_ID) {
        this.base = this.airtable.base(process.env.AIRTABLE_BASE_ID);
      }
    }
  }

  async getDashboardData(): Promise<DashboardData> {
    try {
      // Initialize Airtable lazily
      this.initializeAirtable();
      
      // If Airtable is not configured, return mock data
      if (!process.env.AIRTABLE_API_KEY || !process.env.AIRTABLE_BASE_ID || !this.base) {
        console.log('Airtable not configured, using mock data');
        return mockDashboardData;
      }

      // Fetch data from all three tables
      const [routingRecords, callbackRecords, callRecords] = await Promise.all([
        this.fetchRoutingData(),
        this.fetchCallbackData(),
        this.fetchCallData(),
      ]);

      // Process and combine the data
      return this.processAirtableData(routingRecords, callbackRecords, callRecords);

    } catch (error) {
      console.error('Error fetching from Airtable:', error);
      // Fallback to mock data on error
      return mockDashboardData;
    }
  }

  private async fetchRoutingData(): Promise<RoutingRecord[]> {
    try {
      if (!this.base) return [];
      const tableName = process.env.AIRTABLE_ROUTING_TABLE || 'Routing';
      const records = await this.base(tableName).select().all();
      return records as unknown as RoutingRecord[];
    } catch (error) {
      console.error('Error fetching routing data:', error);
      return [];
    }
  }

  private async fetchCallbackData(): Promise<CallbackRecord[]> {
    try {
      if (!this.base) return [];
      const tableName = process.env.AIRTABLE_CALLBACKS_TABLE || 'Callbacks';
      const records = await this.base(tableName).select().all();
      return records as unknown as CallbackRecord[];
    } catch (error) {
      console.error('Error fetching callback data:', error);
      return [];
    }
  }

  private async fetchCallData(): Promise<CallRecord[]> {
    try {
      if (!this.base) return [];
      const tableName = process.env.AIRTABLE_CALLS_TABLE || 'Calls';
      const records = await this.base(tableName).select().all();
      return records as unknown as CallRecord[];
    } catch (error) {
      console.error('Error fetching call data:', error);
      return [];
    }
  }

  private processAirtableData(
    routingRecords: RoutingRecord[],
    callbackRecords: CallbackRecord[],
    callRecords: CallRecord[]
  ): DashboardData {
    // Initialize counters
    let totalCalls = 0;
    let appointmentsBooked = 0;
    let whatsappSent = 0;
    let unknowns = 0;
    let notInterested = 0;
    let voicemail = 0;
    let toRemove = 0;
    let totalDurationSeconds = 0;

    // Process call records - this is the main data source
    callRecords.forEach(record => {
      const fields = record.fields;
      
      // Count total calls
      totalCalls++;
      
      // Calculate total duration
      if (fields['Duration (seconds)']) {
        totalDurationSeconds += fields['Duration (seconds)'];
      }

      // Analyze call outcomes based on summary or transcript
      const summary = fields.Summary?.toLowerCase() || '';
      const transcript = fields['Full Transcript']?.toLowerCase() || '';
      const status = fields.Status?.toLowerCase() || '';

      // Classify call outcomes based on content analysis
      if (this.isAppointmentBooked(summary, transcript)) {
        appointmentsBooked++;
      } else if (this.isNotInterested(summary, transcript)) {
        notInterested++;
      } else if (this.isVoicemail(summary, transcript, status)) {
        voicemail++;
      } else if (this.isWhatsAppSent(summary, transcript)) {
        whatsappSent++;
      } else if (this.isToRemove(summary, transcript)) {
        toRemove++;
      } else if (status === 'error') {
        // Count errors as unknowns
        unknowns++;
      } else {
        unknowns++;
      }
    });

    // Process callback records for additional appointments
    callbackRecords.forEach(record => {
      const fields = record.fields;
      if (fields.Status === 'Completed') {
        // Completed callbacks likely mean successful appointments
        appointmentsBooked++;
      } else if (fields.Status === 'Scheduled') {
        // Scheduled callbacks indicate interest
        // These might be counted separately or added to appointments
      }
    });

    // Process routing records for call attempts and WhatsApp
    const completedRouting = routingRecords.filter(r => r.fields.Status === 'Completed');
    
    // Add routing attempts to WhatsApp sent (assuming successful routing leads to WhatsApp)
    whatsappSent += completedRouting.length;

    // Convert duration to hours and minutes
    const totalMinutes = Math.floor(totalDurationSeconds / 60);
    const totalCallDuration = {
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
    };

    return {
      totalCalls: Math.max(totalCalls, routingRecords.length), // Use routing records if call records are empty
      appointmentsBooked,
      whatsappSent,
      unknowns,
      notInterested,
      voicemail,
      toRemove,
      totalCallDuration,
    };
  }

  // Helper methods to classify call outcomes based on AI analysis
  private isAppointmentBooked(summary: string, transcript: string): boolean {
    const appointmentKeywords = [
      'appointment', 'scheduled', 'meeting', 'book', 'confirm',
      'slot', 'available', 'time', 'calendar', 'reschedule',
      'wants to book', 'interested in booking', 'schedule a call'
    ];
    return this.containsKeywords(summary + ' ' + transcript, appointmentKeywords);
  }

  private isNotInterested(summary: string, transcript: string): boolean {
    const notInterestedKeywords = [
      'not interested', 'no thanks', 'not now', 'busy',
      'not looking', 'satisfied', 'already have', 'decline',
      'hang up', 'hung up', 'not available'
    ];
    return this.containsKeywords(summary + ' ' + transcript, notInterestedKeywords);
  }

  private isVoicemail(summary: string, transcript: string, status: string): boolean {
    const voicemailKeywords = [
      'voicemail', 'voice mail', 'leave message', 'mailbox',
      'answering machine', 'no answer'
    ];
    return this.containsKeywords(summary + ' ' + transcript + ' ' + status, voicemailKeywords);
  }

  private isWhatsAppSent(summary: string, transcript: string): boolean {
    const whatsappKeywords = [
      'whatsapp', 'message sent', 'text sent', 'follow up',
      'send details', 'send information', 'contact details'
    ];
    return this.containsKeywords(summary + ' ' + transcript, whatsappKeywords);
  }

  private isToRemove(summary: string, transcript: string): boolean {
    const removeKeywords = [
      'remove', 'unsubscribe', 'stop calling', 'do not call',
      'wrong number', 'invalid', 'disconnect', 'block'
    ];
    return this.containsKeywords(summary + ' ' + transcript, removeKeywords);
  }

  private containsKeywords(text: string, keywords: string[]): boolean {
    return keywords.some(keyword => text.includes(keyword));
  }
}
