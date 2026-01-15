# Relyo - Professional Email Hosting SaaS Platform

A complete, production-ready email hosting SaaS platform built with Next.js 14, Supabase, and Cashfree payment gateway.

## 🚀 Features

### Dashboard
- **Authentication**: Email/Password + Google OAuth login/register
- **Plans & Pricing**: 3 tiers (Starter, Professional, Enterprise)
- **Mailbox Selection**: 1-30 mailboxes with dynamic pricing
- **Payment Integration**: Cashfree payment gateway with webhooks
- **Domain Management**: Add domains, view DNS configuration
- **Email Management**: Create and manage mailboxes
- **Billing**: View invoices, manage subscription
- **Activity Log**: Security events, login history
- **Support**: FAQ, ticket submission, live chat

### Webmail
- **Full Email Client**: Inbox, compose, reply, forward
- **Calendar**: View and manage events
- **Contacts**: Add, search, manage contacts
- **Folders**: Inbox, Sent, Drafts, Spam, Trash
- **Labels**: Custom labeling system
- **Rich Features**: Star, read/unread, attachments

### VPS Installer
- **Automated Setup**: One-command installation
- **Email Stack**: Postfix, Dovecot, OpenDKIM, SpamAssassin
- **Database**: PostgreSQL for user/domain management
- **Security**: SSL/TLS, firewall, fail2ban
- **DNS Output**: Ready-to-use DNS records

## 📦 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth with Google OAuth
- **Payments**: Cashfree Payment Gateway
- **Icons**: Lucide React
- **Charts**: Recharts
- **Email Server**: Postfix, Dovecot, OpenDKIM

## 🛠️ Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Cashfree merchant account

### Setup

1. **Clone and install dependencies**
```bash
npm install
```

2. **Configure environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
CASHFREE_APP_ID=your-cashfree-app-id
CASHFREE_SECRET_KEY=your-cashfree-secret-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. **Setup Supabase database**

Go to your Supabase project → SQL Editor and run the schema from `supabase/schema.sql`.

4. **Configure Supabase Auth**

In Supabase Dashboard:
- Enable Email/Password auth
- Enable Google OAuth (add your Google credentials)
- Add redirect URLs:
  - `http://localhost:3000/auth/callback`
  - `https://yourdomain.com/auth/callback` (for production)

5. **Configure Cashfree Webhooks**

In Cashfree Dashboard:
- Add webhook URL: `https://yourdomain.com/api/payments/webhook`
- Select events: Payment Success, Payment Failed, Payment Dropped

6. **Run development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── payments/
│   │       ├── create-order/route.ts
│   │       └── webhook/route.ts
│   ├── auth/
│   │   ├── callback/route.ts
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── dashboard/
│   │   ├── accounts/
│   │   │   ├── [id]/
│   │   │   │   ├── mailboxes/
│   │   │   │   └── setup/
│   │   │   └── page.tsx
│   │   ├── activity/page.tsx
│   │   ├── billing/page.tsx
│   │   ├── domains/page.tsx
│   │   ├── payment/page.tsx
│   │   ├── plans/page.tsx
│   │   ├── settings/page.tsx
│   │   ├── support/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── webmail/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── pricing.ts
│   ├── security.ts
│   ├── supabase.ts
│   └── utils.ts
installer/
├── install.sh
└── quick-install.sh
supabase/
└── schema.sql
```

## 🖥️ VPS Deployment

### Email Server Setup

Upload installer to your Ubuntu/Debian VPS:

```bash
# Upload installer
scp -r installer/ user@your-server:/opt/relyo/

# SSH into server
ssh user@your-server

# Make executable and run
chmod +x /opt/relyo/installer/install.sh
sudo /opt/relyo/installer/install.sh
```

Follow the prompts to enter:
- Hostname (e.g., mail.yourdomain.com)
- Domain name
- Admin email

The installer will output DNS records to configure with your domain registrar.

### Application Deployment

1. **Build for production**
```bash
npm run build
```

2. **Deploy to Vercel (recommended)**
```bash
vercel --prod
```

Or deploy to any Node.js hosting:
```bash
npm start
```

## 💳 Payment Plans

| Plan | Price/Mailbox | Mailboxes | Storage |
|------|--------------|-----------|---------|
| Starter | ₹99/month | 1-5 | 5GB |
| Professional | ₹149/month | 1-20 | 25GB |
| Enterprise | ₹249/month | 1-30 | 100GB |

## 🔒 Security Features

- Password hashing with bcrypt
- AES-256 encryption for sensitive data
- Input validation and sanitization
- Rate limiting
- CSRF protection
- Secure HTTP headers
- Row Level Security (RLS) in Supabase
- SSL/TLS for email connections
- SPF, DKIM, DMARC for email authentication

## 📧 Email Features

- Custom domain email (you@yourdomain.com)
- IMAP/POP3/SMTP access
- Spam filtering (SpamAssassin)
- Virus scanning
- Email forwarding
- Autoresponders
- Catch-all addresses
- Webmail access

## 🎨 UI Design

The interface features:
- Warm cream background (#faf8f5)
- Dark sidebar (#1a1a1f)
- Orange accent color (#ec7d21)
- Clean, professional typography
- Responsive design
- Smooth animations

## 📝 License

MIT License - feel free to use for commercial projects.

## 🤝 Support

For issues or questions:
- Email: support@relyo.io
- Documentation: https://docs.relyo.io
