'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  Shield,
  Lock,
  Check,
  Globe,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/supabase';
import { formatCurrency, isValidDomain } from '@/lib/utils';

export default function PaymentPage() {
  const router = useRouter();
  const [planData, setPlanData] = useState<any>(null);
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState(1); // 1: Domain Entry, 2: Payment

  useEffect(() => {
    const savedPlan = sessionStorage.getItem('selectedPlan');
    if (!savedPlan) {
      router.push('/dashboard/plans');
      return;
    }
    setPlanData(JSON.parse(savedPlan));
  }, [router]);

  const handleDomainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidDomain(domain)) {
      toast.error('Please enter a valid domain name');
      return;
    }
    setStep(2);
  };

  const handlePayment = async () => {
    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please login to continue');
        router.push('/auth/login');
        return;
      }

      // Create order in database
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          plan_id: planData.planId,
          mailbox_count: planData.mailboxCount,
          amount: planData.totalPrice,
          domain: domain,
          status: 'pending',
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Initialize Cashfree payment
      const response = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          amount: planData.totalPrice,
          customerEmail: user.email,
          customerName: user.user_metadata?.name || 'Customer',
          customerPhone: user.user_metadata?.phone || '9999999999',
        }),
      });

      const paymentData = await response.json();

      if (paymentData.error) {
        throw new Error(paymentData.error);
      }

      // Redirect to Cashfree payment page or handle payment session
      if (paymentData.payment_session_id) {
        // For production, use Cashfree SDK
        window.location.href = paymentData.payment_link;
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  // Demo payment for development
  const handleDemoPayment = async () => {
    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please login to continue');
        return;
      }

      // Create subscription
      const { data: subscription, error: subError } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          plan_id: planData.planId,
          mailbox_count: planData.mailboxCount,
          amount: planData.totalPrice,
          status: 'active',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        })
        .select()
        .single();

      if (subError) throw subError;

      // Create domain
      const { data: domainData, error: domainError } = await supabase
        .from('domains')
        .insert({
          user_id: user.id,
          subscription_id: subscription.id,
          domain: domain,
          mailbox_limit: planData.mailboxCount,
          status: 'pending_verification',
        })
        .select()
        .single();

      if (domainError) throw domainError;

      // Log activity
      await supabase.from('activity_log').insert({
        user_id: user.id,
        type: 'success',
        message: `Subscription activated for ${domain}`,
      });

      toast.success('Payment successful! Setting up your domain...');
      sessionStorage.removeItem('selectedPlan');
      router.push(`/dashboard/accounts/${domainData.id}/setup`);
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  if (!planData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto fade-in">
      {/* Back Button */}
      <button
        onClick={() => step === 1 ? router.push('/dashboard/plans') : setStep(1)}
        className="flex items-center gap-2 text-gray-600 hover:text-dark-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        {step === 1 ? 'Back to Plans' : 'Back to Domain'}
      </button>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4 mb-12">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary-500' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            step >= 1 ? 'bg-primary-500 text-white' : 'bg-gray-200'
          }`}>
            {step > 1 ? <Check className="w-5 h-5" /> : '1'}
          </div>
          <span className="font-medium">Domain</span>
        </div>
        <div className={`w-16 h-0.5 ${step >= 2 ? 'bg-primary-500' : 'bg-gray-200'}`} />
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary-500' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            step >= 2 ? 'bg-primary-500 text-white' : 'bg-gray-200'
          }`}>
            2
          </div>
          <span className="font-medium">Payment</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {step === 1 ? (
            <div className="card p-8">
              <h2 className="text-2xl font-bold text-dark-900 mb-2">Enter Your Domain</h2>
              <p className="text-gray-500 mb-8">
                Enter the domain name you want to use for your business emails
              </p>

              <form onSubmit={handleDomainSubmit}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Domain Name
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value.toLowerCase())}
                      className="input-field pl-12"
                      placeholder="yourdomain.com"
                      required
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Example: company.com, mybusiness.in
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-blue-800 font-medium">Important</p>
                      <p className="text-sm text-blue-700">
                        You must own this domain or have access to its DNS settings to complete the setup.
                      </p>
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full btn-primary py-3">
                  Continue to Payment
                </button>
              </form>
            </div>
          ) : (
            <div className="card p-8">
              <h2 className="text-2xl font-bold text-dark-900 mb-2">Payment</h2>
              <p className="text-gray-500 mb-8">
                Complete your payment to activate your email hosting
              </p>

              {/* Domain Confirmation */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-primary-500" />
                  <div>
                    <p className="text-sm text-gray-500">Domain</p>
                    <p className="font-semibold text-dark-900">{domain}</p>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-4 mb-8">
                <h3 className="font-semibold text-dark-900">Payment Method</h3>
                
                <div className="border-2 border-primary-500 rounded-xl p-4 bg-primary-50/30">
                  <label className="flex items-center gap-4 cursor-pointer">
                    <input type="radio" name="payment" defaultChecked className="w-5 h-5 text-primary-500" />
                    <div className="flex items-center gap-3 flex-1">
                      <CreditCard className="w-6 h-6 text-gray-600" />
                      <div>
                        <p className="font-medium text-dark-900">Pay with Cashfree</p>
                        <p className="text-sm text-gray-500">UPI, Cards, Net Banking, Wallets</p>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Security Badges */}
              <div className="flex items-center justify-center gap-6 mb-8 py-4 border-y border-gray-100">
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <Lock className="w-4 h-4 text-green-500" />
                  <span>256-bit SSL</span>
                </div>
              </div>

              {/* Payment Button */}
              <button
                onClick={handleDemoPayment}
                disabled={processing}
                className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2"
              >
                {processing ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    Pay {formatCurrency(planData.totalPrice)}
                  </>
                )}
              </button>

              <p className="text-center text-sm text-gray-500 mt-4">
                By completing this purchase, you agree to our Terms of Service
              </p>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-6">
            <h3 className="font-semibold text-dark-900 mb-4">Order Summary</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Plan</span>
                <span className="font-medium text-dark-900 capitalize">{planData.planId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Mailboxes</span>
                <span className="font-medium text-dark-900">{planData.mailboxCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Billing</span>
                <span className="font-medium text-dark-900">Monthly</span>
              </div>
              {domain && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Domain</span>
                  <span className="font-medium text-dark-900 truncate max-w-[150px]">{domain}</span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 mt-4 pt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-dark-900">Total</span>
                <div className="text-right">
                  <span className="text-xl font-bold text-primary-500">
                    {formatCurrency(planData.totalPrice)}
                  </span>
                  <span className="text-gray-500 text-sm">/mo</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Check className="w-4 h-4 text-green-500" />
                <span>Instant activation</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Check className="w-4 h-4 text-green-500" />
                <span>Cancel anytime</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Check className="w-4 h-4 text-green-500" />
                <span>24/7 support</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
