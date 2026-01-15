'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Download,
  Calendar,
  Check,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate, formatCurrency, getDaysRemaining } from '@/lib/utils';
import { PLANS } from '@/lib/pricing';

export default function BillingPage() {
  const [subscription, setSubscription] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBillingData();
  }, []);

  const fetchBillingData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch subscription
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single();

      setSubscription(subData);

      // Fetch orders as invoices
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false });

      setInvoices(ordersData || []);
    } catch (error) {
      console.error('Error fetching billing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentPlan = PLANS.find(p => p.id === subscription?.plan_id);
  const daysRemaining = subscription ? getDaysRemaining(subscription.current_period_end) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-900">Billing & Subscription</h1>
        <p className="text-gray-500">Manage your subscription and billing information</p>
      </div>

      {/* Current Plan */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-dark-900 mb-1">Current Plan</h2>
            {subscription ? (
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-primary-500 capitalize">
                  {subscription.plan_id}
                </span>
                <span className="badge badge-success">Active</span>
              </div>
            ) : (
              <p className="text-gray-500">No active subscription</p>
            )}
          </div>
          {subscription ? (
            <Link href="/dashboard/plans" className="btn-secondary">
              Upgrade Plan
            </Link>
          ) : (
            <Link href="/dashboard/plans" className="btn-primary">
              Choose a Plan
            </Link>
          )}
        </div>

        {subscription && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-gray-100">
            <div>
              <p className="text-sm text-gray-500 mb-1">Mailboxes</p>
              <p className="text-xl font-semibold text-dark-900">{subscription.mailbox_count}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Monthly Cost</p>
              <p className="text-xl font-semibold text-dark-900">{formatCurrency(subscription.amount)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Renewal Date</p>
              <p className="text-xl font-semibold text-dark-900">{formatDate(subscription.current_period_end)}</p>
              <p className="text-sm text-gray-500">{daysRemaining} days remaining</p>
            </div>
          </div>
        )}
      </div>

      {/* Plan Features */}
      {currentPlan && (
        <div className="card p-6">
          <h3 className="font-semibold text-dark-900 mb-4">Plan Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentPlan.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                <span className="text-gray-600">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Method */}
      <div className="card p-6">
        <h3 className="font-semibold text-dark-900 mb-4">Payment Method</h3>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-8 bg-gradient-to-r from-blue-500 to-blue-700 rounded flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-medium text-dark-900">Cashfree Payment</p>
              <p className="text-sm text-gray-500">UPI, Cards, Net Banking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Billing History */}
      <div className="card">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-semibold text-dark-900">Billing History</h3>
        </div>
        
        {invoices.length === 0 ? (
          <div className="p-8 text-center">
            <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No billing history yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Check className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-dark-900">
                      {invoice.plan_id.charAt(0).toUpperCase() + invoice.plan_id.slice(1)} Plan - {invoice.mailbox_count} Mailboxes
                    </p>
                    <p className="text-sm text-gray-500">{formatDate(invoice.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-dark-900">{formatCurrency(invoice.amount)}</span>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Download className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Subscription */}
      {subscription && (
        <div className="card p-6 border-red-100">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-dark-900 mb-1">Cancel Subscription</h3>
              <p className="text-gray-500 text-sm mb-4">
                If you cancel your subscription, your email hosting will remain active until {formatDate(subscription.current_period_end)}. 
                After that, your mailboxes will be disabled.
              </p>
              <button className="text-red-500 hover:text-red-600 text-sm font-medium">
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
