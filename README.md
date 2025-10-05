# Dashboard Agent

A modern, responsive admin dashboard built with Next.js 15, TypeScript, and Tailwind CSS. Features call center analytics, authentication, dark/light mode toggle, and beautiful charts.

## Features

- 🔐 **Admin Authentication System** - Secure login with JWT tokens
- 📊 **Interactive Dashboard** - Beautiful charts and metric cards
- 🌙 **Dark/Light Mode** - Seamless theme switching
- 📱 **Responsive Design** - Works perfectly on all device sizes
- 🔄 **Airtable Integration** - Fetch real data with fallback to mock data
- 📈 **Real-time Charts** - Pie charts and time series visualization
- ⚡ **Fast & Modern** - Built with Next.js 15 and React 19

## Dashboard Metrics

The dashboard displays the following call center metrics:

- Total calls made
- Appointments booked
- WhatsApp messages sent
- Unknown calls
- Not interested calls
- Voicemail calls
- Calls to remove
- Total call duration

## Authentication

### Default Demo Credentials
- **Email**: admin@demo.com
- **Password**: admin123

### Custom Credentials
You can set your own admin credentials in the `.env.local` file:
- **ADMIN_EMAIL**: Your custom admin email
- **ADMIN_PASSWORD**: Your custom admin password

If environment variables are not set, the system will use the default demo credentials.

## Getting Started

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `.env.local` and configure your credentials:
   ```bash
   # Authentication (Optional - uses defaults if not set)
   ADMIN_EMAIL=admin@yourdomain.com
   ADMIN_PASSWORD=your-secure-password
   
   # Optional: Configure Airtable
   AIRTABLE_API_KEY=your_airtable_api_key_here
   AIRTABLE_BASE_ID=your_airtable_base_id_here
   AIRTABLE_ROUTING_TABLE=Routing
   AIRTABLE_CALLBACKS_TABLE=Callbacks
   AIRTABLE_CALLS_TABLE=Calls
   
   # Required: JWT Secret
   NEXTAUTH_SECRET=your-secret-key-change-this-in-production
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Airtable Setup (Optional)

If you want to connect to Airtable:

1. Create an Airtable account and a new base
2. Create a table named 'Dashboard' with these fields:
   - Total Calls (Number)
   - Appointments Booked (Number)
   - WhatsApp Sent (Number)
   - Unknowns (Number)
   - Not Interested (Number)
   - Voicemail (Number)
   - To Remove (Number)
   - Call Duration Hours (Number)
   - Call Duration Minutes (Number)

3. Get your API key from Airtable account settings
4. Get your Base ID from the API documentation
5. Update the `.env.local` file with your credentials

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Authentication**: JWT with bcrypt
- **Icons**: Lucide React
- **Theme**: next-themes
- **Data Source**: Airtable (optional)

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/
│   ├── auth/              # Authentication components
│   ├── dashboard/         # Dashboard components
│   ├── ui/                # Reusable UI components
│   └── theme-provider.tsx # Theme provider
├── lib/                   # Utility libraries
│   ├── airtable.ts        # Airtable service
│   ├── auth.ts            # Authentication service
│   ├── mockData.ts        # Mock data for testing
│   └── utils.ts           # Utility functions
└── types/                 # TypeScript type definitions
```

## Build & Deploy

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Start production server:**
   ```bash
   npm run start
   ```

3. **Deploy to Vercel:**
   The easiest way to deploy is using the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

## Security & Production Notes

⚠️ **Important**: This authentication system is designed for demo/development purposes.

For production use, consider implementing:
- Password hashing for custom passwords (currently only default password is hashed)
- Database-backed user management
- JWT token refresh mechanism
- Rate limiting for login attempts
- HTTPS enforcement
- Environment variable validation

## Customization

- **Modify metrics**: Update `src/types/index.ts` and `src/lib/mockData.ts`
- **Change theme colors**: Update CSS variables in `src/app/globals.css`
- **Add new charts**: Create components in `src/components/dashboard/`
- **Update authentication**: Modify `src/lib/auth.ts`
- **Custom credentials**: Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`

## License

This project is open source and available under the [MIT License](LICENSE).
