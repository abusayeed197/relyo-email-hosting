'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, User, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/supabase';
import { validatePassword } from '@/lib/security';
import Link from 'next/link';

export default function CreateMailboxPage() {
  const params = useParams();
  const router = useRouter();
  const [prefix, setPrefix] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [domain, setDomain] = useState<any>(null);

  useState(() => {
    const fetchDomain = async () => {
      const { data } = await supabase
        .from('domains')
        .select('*, mailboxes(*)')
        .eq('id', params.id)
        .single();
      setDomain(data);
    };
    fetchDomain();
  });

  const handleCreateMailbox = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!prefix.trim()) {
      toast.error('Please enter an email prefix');
      return;
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(prefix)) {
      toast.error('Email prefix can only contain letters, numbers, dots, hyphens, and underscores');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const validation = validatePassword(password);
    if (!validation.valid) {
      toast.error(validation.message);
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please login to continue');
        return;
      }

      // Check mailbox limit
      if (domain?.mailboxes?.length >= domain?.mailbox_limit) {
        toast.error('You have reached your mailbox limit');
        return;
      }

      // Check if email already exists
      const { data: existingMailbox } = await supabase
        .from('mailboxes')
        .select('id')
        .eq('domain_id', params.id)
        .eq('prefix', prefix.toLowerCase())
        .single();

      if (existingMailbox) {
        toast.error('This email address already exists');
        return;
      }

      // Create mailbox
      const { data: mailbox, error } = await supabase
        .from('mailboxes')
        .insert({
          domain_id: params.id,
          prefix: prefix.toLowerCase(),
          password_hash: password, // In production, hash this server-side
          storage_limit: '5GB',
          storage_used: '0MB',
          status: 'active',
        })
        .select()
        .single();

      if (error) throw error;

      // Log activity
      await supabase.from('activity_log').insert({
        user_id: user.id,
        type: 'success',
        message: `Created email ${prefix}@${domain?.domain}`,
      });

      toast.success('Email address created successfully!');
      router.push(`/dashboard/accounts/${params.id}`);
    } catch (error: any) {
      console.error('Error creating mailbox:', error);
      toast.error(error.message || 'Failed to create email address');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto fade-in">
      {/* Back Button */}
      <Link
        href={`/dashboard/accounts/${params.id}`}
        className="flex items-center gap-2 text-gray-600 hover:text-dark-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Domain
      </Link>

      <div className="card p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-dark-900 mb-2">Create New Email</h1>
          <p className="text-gray-500">
            Create a new email address for{' '}
            <span className="font-semibold text-dark-900">{domain?.domain}</span>
          </p>
        </div>

        <form onSubmit={handleCreateMailbox} className="space-y-6">
          {/* Email Prefix */}
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-2">
              Email Address
            </label>
            <div className="flex">
              <div className="relative flex-1">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value.toLowerCase())}
                  className="input-field pl-12 rounded-r-none border-r-0"
                  placeholder="john.doe"
                  required
                />
              </div>
              <div className="bg-gray-100 border border-gray-200 border-l-0 rounded-r-xl px-4 flex items-center">
                <span className="text-gray-600 font-medium">@{domain?.domain || 'domain.com'}</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Use letters, numbers, dots, hyphens, or underscores
            </p>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-2">
              Email Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-12 pr-12"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`input-field pl-12 pr-12 ${
                  confirmPassword && password !== confirmPassword
                    ? 'border-red-500 focus:border-red-500'
                    : ''
                }`}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="text-red-500 text-sm mt-1">Passwords do not match</p>
            )}
          </div>

          {/* Password Requirements */}
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm font-medium text-dark-700 mb-2">Password Requirements:</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className={`flex items-center gap-2 ${password.length >= 8 ? 'text-green-600' : 'text-gray-400'}`}>
                <Check className="w-4 h-4" />
                At least 8 characters
              </div>
              <div className={`flex items-center gap-2 ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
                <Check className="w-4 h-4" />
                Uppercase letter
              </div>
              <div className={`flex items-center gap-2 ${/[a-z]/.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
                <Check className="w-4 h-4" />
                Lowercase letter
              </div>
              <div className={`flex items-center gap-2 ${/[0-9]/.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
                <Check className="w-4 h-4" />
                Number
              </div>
              <div className={`flex items-center gap-2 ${/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'text-green-600' : 'text-gray-400'}`}>
                <Check className="w-4 h-4" />
                Special character
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Mail className="w-5 h-5" />
                Create Email Address
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
