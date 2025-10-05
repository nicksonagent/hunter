# Airtable Setup Guide

This document explains how to configure your Airtable base to work with the dashboard.

## Required Airtable Structure

Your Airtable base should contain **3 tables** with the following structure:

### 1. Routing Table
**Table Name**: `Routing` (or customize via `AIRTABLE_ROUTING_TABLE`)

| Field Name | Field Type | Description |
|------------|------------|-------------|
| PhoneNumberToCall | Phone number | Target phone number |
| ScheduledTimeUTC | Date & time | When the call is scheduled |
| Status | Single select | Options: Scheduled, Completed, Processing, Error |
| AgentID | Single line text | ID of the assigned agent |
| OriginalConversationID | Single line text | Reference to conversation |
| FromNumber | Phone number | Calling from number |

### 2. Callbacks Table
**Table Name**: `Callbacks` (or customize via `AIRTABLE_CALLBACKS_TABLE`)

| Field Name | Field Type | Description |
|------------|------------|-------------|
| Status | Single select | Options: Scheduled, Completed, Processing, Error |
| PhoneNumber | Phone number | Customer phone number |
| RequestedTime | Date & time | When callback was requested |
| AgentID | Single line text | ID of the assigned agent |
| ConversationID | Single line text | Reference to conversation |

### 3. Calls Table
**Table Name**: `Calls` (or customize via `AIRTABLE_CALLS_TABLE`)

| Field Name | Field Type | Description |
|------------|------------|-------------|
| Conversation ID | Single line text | Unique conversation identifier |
| Timestamp Date | Date & time | When the call occurred |
| Calling Number | Phone number | Number making the call |
| Called Number | Phone number | Number being called |
| Status | Single select | Options: Completed, Error, In Progress |
| Summary | Long text | AI-generated call summary |
| Full Transcript | Long text | Complete call transcript |
| Duration (seconds) | Number | Call duration in seconds |
| Agent ID | Single line text | ID of the agent who handled the call |

## Environment Configuration

Add these variables to your `.env.local` file:

```bash
# Required - Get from Airtable
AIRTABLE_API_KEY=your_personal_access_token
AIRTABLE_BASE_ID=your_base_id

# Optional - Customize table names if different
AIRTABLE_ROUTING_TABLE=Routing
AIRTABLE_CALLBACKS_TABLE=Callbacks
AIRTABLE_CALLS_TABLE=Calls
```

## How to Get Credentials

### 1. Personal Access Token (API Key)
1. Go to [Airtable Developer Hub](https://airtable.com/developers/web/api/introduction)
2. Click "Create token"
3. Name it "Dashboard Agent"
4. Add these scopes:
   - `data.records:read`
   - `data.records:write` (if you plan to update records)
5. Select your base
6. Copy the generated token

### 2. Base ID
1. Go to your Airtable base
2. Click "Help" → "API documentation"
3. The Base ID is shown at the top (starts with `app`)

## Data Processing Logic

The dashboard automatically processes your Airtable data as follows:

### Call Analysis
- **Total Calls**: Count of all records in Calls table
- **Call Duration**: Sum of all "Duration (seconds)" fields
- **Call Outcomes**: Analyzed from Summary and Full Transcript using AI keywords:
  - **Appointments Booked**: Keywords like "appointment", "scheduled", "meeting", "book"
  - **Not Interested**: Keywords like "not interested", "busy", "decline"
  - **Voicemail**: Keywords like "voicemail", "no answer"
  - **WhatsApp Sent**: Keywords like "whatsapp", "message sent", "follow up"
  - **To Remove**: Keywords like "remove", "unsubscribe", "wrong number"
  - **Unknowns**: Calls that don't match other categories or have "error" status

### Callback Analysis
- **Completed** callbacks are added to appointments booked
- **Scheduled** callbacks indicate future appointments

### Routing Analysis
- **Completed** routing attempts are added to WhatsApp sent count
- Total routing records supplement total calls if calls table is empty

## Testing

1. **Without Airtable**: The dashboard uses mock data automatically
2. **With Airtable**: Configure the environment variables and the dashboard will:
   - Fetch real data from your tables
   - Process and categorize the data
   - Fall back to mock data if there are any errors
   - Log detailed information to the console for debugging

## Example Data Structure

### Sample Routing Record
```json
{
  "PhoneNumberToCall": "+1234567890",
  "ScheduledTimeUTC": "2025-10-02 20:07",
  "Status": "Completed",
  "AgentID": "agent_12345",
  "OriginalConversationID": "conv_abc123",
  "FromNumber": "+0987654321"
}
```

### Sample Callback Record
```json
{
  "Status": "Completed",
  "PhoneNumber": "+1234567890",
  "RequestedTime": "2025-10-03 14:30",
  "AgentID": "agent_12345",
  "ConversationID": "conv_def456"
}
```

### Sample Call Record
```json
{
  "Conversation ID": "conv_abc123",
  "Timestamp Date": "2025-10-02 14:28",
  "Calling Number": "+0987654321",
  "Called Number": "+1234567890",
  "Status": "Completed",
  "Summary": "The user wants to book an appointment for next week",
  "Full Transcript": "Agent: Hi, this is calling about... User: Yes, I'd like to schedule an appointment...",
  "Duration (seconds)": 180,
  "Agent ID": "agent_12345"
}
```

## Troubleshooting

1. **Check console logs** in your browser dev tools for detailed error messages
2. **Verify table names** match your environment variables
3. **Ensure field names** match exactly (case-sensitive)
4. **Test API key** has proper permissions for your base
5. **Check base ID** is correct (starts with `app`)

The system is designed to be resilient - if Airtable fails, it will use mock data so your dashboard always works.
