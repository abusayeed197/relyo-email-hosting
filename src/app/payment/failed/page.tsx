'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function PaymentFailedPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const reason = searchParams.get('reason') || 'Payment was unsuccessful';

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Failed Header */}
        <div className="bg-gradient-to-br from-red-500 to-red-600 p-8 text-center text-white">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
          <p className="text-white/80">Don't worry, no amount was deducted</p>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="bg-red-50 rounded-xl p-4 mb-6">
            <p className="text-red-800 text-sm">
              <strong>Reason:</strong> {reason}
            </p>
            {orderId && (
              <p className="text-red-600 text-xs mt-2 font-mono">
                Order ID: {orderId}
              </p>
            )}
          </div>

          <div className="space-y-4 mb-6">
            <h3 className="font-semibold text-dark-900">What you can do:</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                Check if your payment method has sufficient balance
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                Ensure your card is enabled for online transactions
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                Try a different payment method (UPI, Net Banking, etc.)
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                Contact your bank if the issue persists
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={() => router.push('/dashboard/plans')}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Try Again
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Need help? <a href="/dashboard/support" className="text-primary-500 hover:underline">Contact Support</a>
          </p>
        </div>
      </div>
    </div>
  );
}
