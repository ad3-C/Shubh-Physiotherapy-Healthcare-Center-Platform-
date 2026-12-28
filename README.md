# Shubh Physiotherapy Healthcare Center Platform

Complete patient management and treatment workflow platform.

## Features
- Patient registration with OTP verification
- Informed consent with medicolegal compliance
- Razorpay payment integration
- Treatment workflow SOP tracking
- WhatsApp notifications
- Insurance reimbursement support

## Tech Stack
- Next.js 14 (App Router)
- Supabase (PostgreSQL)
- Razorpay (Payments)
- WhatsApp Business API
- Tailwind CSS

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Supabase
1. Create project at https://supabase.com
2. Run `supabase/schema.sql` in SQL Editor
3. Copy URL and keys to `.env.local`

### 3. Setup Razorpay
1. Create account at https://razorpay.com
2. Generate API keys (Test mode first)
3. Add keys to `.env.local`

### 4. Setup WhatsApp Business API
1. Go to Meta Business Suite
2. Create WhatsApp Business Account
3. Get Phone Number ID and Access Token
4. Add to `.env.local`

### 5. Run Development Server
```bash
npm run dev
```

Open http://localhost:3000

## Deployment

### Deploy to Render
1. Push code to GitHub
2. Connect repository to Render
3. Add environment variables
4. Deploy!

## Security
- All secrets in `.env.local` (never committed)
- Row Level Security (RLS) enabled
- DPDP Act 2023 compliant
- DISHA Guidelines followed

## License
Private - Shubh Physiotherapy Healthcare Center
