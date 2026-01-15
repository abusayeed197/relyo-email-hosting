'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Minus, Plus, ArrowRight, Shield, Zap, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { PLANS, calculateMonthlyPrice, MIN_MAILBOXES, MAX_MAILBOXES } from '@/lib/pricing';
import { formatCurrency, cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';

export default function PlansPage() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState('professional');
  const [mailboxCount, setMailboxCount] = useState(5);
  const [loading, setLoading] = useState(false);

  const selectedPlanData = PLANS.find(p => p.id === selectedPlan);
  const totalPrice = calculateMonthlyPrice(selectedPlan, mailboxCount);

  const handleMailboxChange = (delta: number) => {
    const newCount = mailboxCount + delta;
    const maxForPlan = selectedPlanData?.maxMailboxes || MAX_MAILBOXES;
    if (newCount >= MIN_MAILBOXES && newCount <= maxForPlan) {
      setMailboxCount(newCount);
    }
  };

  const handleProceedToPayment = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please login to continue');
        router.push('/auth/login');
        return;
      }

      // Store selection in session storage for payment page
      sessionStorage.setItem('selectedPlan', JSON.stringify({
        planId: selectedPlan,
        mailboxCount,
        totalPrice,
      }));

      router.push('/dashboard/payment');
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto fade-in">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-dark-900 mb-4">Choose Your Plan</h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Select the perfect plan for your business email needs. All plans include webmail, calendar, and contacts.
        </p>
      </div>

      {/* Trust Badges */}
      <div className="flex flex-wrap items-center justify-center gap-8 mb-12">
        <div className="flex items-center gap-2 text-gray-600">
          <Shield className="w-5 h-5 text-green-500" />
          <span className="text-sm">Enterprise Security</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Zap className="w-5 h-5 text-yellow-500" />
          <span className="text-sm">99.9% Uptime</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Clock className="w-5 h-5 text-blue-500" />
          <span className="text-sm">24/7 Support</span>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            onClick={() => {
              setSelectedPlan(plan.id);
              if (mailboxCount > plan.maxMailboxes) {
                setMailboxCount(plan.maxMailboxes);
              }
            }}
            className={cn(
              'card p-6 cursor-pointer transition-all duration-300 relative',
              selectedPlan === plan.id
                ? 'border-2 border-primary-500 shadow-lg'
                : 'hover:shadow-md hover:border-gray-200'
            )}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-primary-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Most Popular
                </span>
              </div>
            )}

            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-dark-900 mb-2">{plan.name}</h3>
              <p className="text-gray-500 text-sm">{plan.description}</p>
            </div>

            <div className="text-center mb-6">
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-3xl font-bold text-dark-900">
                  {formatCurrency(plan.basePrice)}
                </span>
                <span className="text-gray-500">/month</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                + {formatCurrency(plan.pricePerMailbox)}/mailbox
              </p>
            </div>

            <div className="space-y-3 mb-6">
              {plan.features.slice(0, 6).map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-600">{feature}</span>
                </div>
              ))}
              {plan.features.length > 6 && (
                <p className="text-sm text-primary-500 font-medium pl-8">
                  +{plan.features.length - 6} more features
                </p>
              )}
            </div>

            <div className="text-center">
              <div className={cn(
                'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium',
                selectedPlan === plan.id
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              )}>
                {selectedPlan === plan.id ? (
                  <>
                    <Check className="w-4 h-4" />
                    Selected
                  </>
                ) : (
                  'Select Plan'
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mailbox Selection */}
      <div className="card p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-dark-900 mb-2">Select Number of Mailboxes</h3>
            <p className="text-gray-500">
              You can create up to {selectedPlanData?.maxMailboxes} mailboxes with the {selectedPlanData?.name} plan
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => handleMailboxChange(-1)}
              disabled={mailboxCount <= MIN_MAILBOXES}
              className="w-12 h-12 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Minus className="w-5 h-5" />
            </button>
            
            <div className="w-20 text-center">
              <span className="text-3xl font-bold text-dark-900">{mailboxCount}</span>
            </div>
            
            <button
              onClick={() => handleMailboxChange(1)}
              disabled={mailboxCount >= (selectedPlanData?.maxMailboxes || MAX_MAILBOXES)}
              className="w-12 h-12 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Price Slider Visualization */}
        <div className="mt-8">
          <input
            type="range"
            min={MIN_MAILBOXES}
            max={selectedPlanData?.maxMailboxes || MAX_MAILBOXES}
            value={mailboxCount}
            onChange={(e) => setMailboxCount(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
          />
          <div className="flex justify-between text-sm text-gray-500 mt-2">
            <span>{MIN_MAILBOXES} mailbox</span>
            <span>{selectedPlanData?.maxMailboxes || MAX_MAILBOXES} mailboxes</span>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="card p-8">
        <h3 className="text-xl font-bold text-dark-900 mb-6">Order Summary</h3>
        
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-600">Plan</span>
            <span className="font-semibold text-dark-900">{selectedPlanData?.name}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-600">Base Price</span>
            <span className="font-semibold text-dark-900">{formatCurrency(selectedPlanData?.basePrice || 0)}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-600">Mailboxes ({mailboxCount} × {formatCurrency(selectedPlanData?.pricePerMailbox || 0)})</span>
            <span className="font-semibold text-dark-900">
              {formatCurrency((selectedPlanData?.pricePerMailbox || 0) * mailboxCount)}
            </span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-600">Billing Cycle</span>
            <span className="font-semibold text-dark-900">Monthly</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-600">Storage per Mailbox</span>
            <span className="font-semibold text-dark-900">{selectedPlanData?.storage}</span>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-dark-900">Total Amount</span>
            <div className="text-right">
              <span className="text-3xl font-bold text-primary-500">{formatCurrency(totalPrice)}</span>
              <span className="text-gray-500">/month</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleProceedToPayment}
          disabled={loading}
          className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-lg"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Proceed to Payment
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          Secure payment powered by Cashfree. You can cancel anytime.
        </p>
      </div>
    </div>
  );
}
