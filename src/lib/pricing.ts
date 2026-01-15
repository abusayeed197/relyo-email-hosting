// Pricing Plans Configuration
export interface Plan {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  pricePerMailbox: number;
  features: string[];
  maxMailboxes: number;
  storage: string;
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Perfect for small teams and startups',
    basePrice: 99,
    pricePerMailbox: 49,
    maxMailboxes: 10,
    storage: '5 GB',
    features: [
      'Up to 10 mailboxes',
      '5 GB storage per mailbox',
      'Webmail access',
      'Calendar & Contacts',
      'Spam protection',
      'Email support',
      'Mobile app access',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Best for growing businesses',
    basePrice: 199,
    pricePerMailbox: 39,
    maxMailboxes: 20,
    storage: '15 GB',
    popular: true,
    features: [
      'Up to 20 mailboxes',
      '15 GB storage per mailbox',
      'Webmail access',
      'Calendar & Contacts',
      'Advanced spam protection',
      'Priority email support',
      'Mobile app access',
      'Email forwarding',
      'Auto-responders',
      'Email aliases',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large organizations',
    basePrice: 399,
    pricePerMailbox: 29,
    maxMailboxes: 30,
    storage: '50 GB',
    features: [
      'Up to 30 mailboxes',
      '50 GB storage per mailbox',
      'Webmail access',
      'Calendar & Contacts',
      'Enterprise spam protection',
      '24/7 priority support',
      'Mobile app access',
      'Email forwarding',
      'Auto-responders',
      'Unlimited email aliases',
      'Email archiving',
      'Advanced security features',
      'Admin dashboard',
      'API access',
    ],
  },
];

export const MIN_MAILBOXES = 1;
export const MAX_MAILBOXES = 30;

export function calculatePrice(planId: string, mailboxCount: number): number {
  const plan = PLANS.find(p => p.id === planId);
  if (!plan) return 0;
  
  const count = Math.min(Math.max(mailboxCount, MIN_MAILBOXES), plan.maxMailboxes);
  return plan.basePrice + (plan.pricePerMailbox * count);
}

export function calculateMonthlyPrice(planId: string, mailboxCount: number): number {
  return calculatePrice(planId, mailboxCount);
}
