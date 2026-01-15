'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Globe,
  Plus,
  Mail,
  Settings,
  ExternalLink,
  MoreVertical,
  CheckCircle,
  Clock,
  AlertCircle,
  Trash2,
  Eye,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AccountsPage() {
  const [domains, setDomains] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);

  useEffect(() => {
    fetchDomains();
  }, []);

  const fetchDomains = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('domains')
        .select('*, mailboxes(*), subscriptions(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDomains(data || []);
    } catch (error) {
      console.error('Error fetching domains:', error);
      toast.error('Failed to load domains');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'pending_verification':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return 'badge-success';
      case 'pending_verification':
        return 'badge-warning';
      default:
        return 'badge-error';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Email Accounts</h1>
          <p className="text-gray-500">Manage your domains and email addresses</p>
        </div>
        <Link href="/dashboard/accounts/new" className="btn-primary flex items-center gap-2 w-fit">
          <Plus className="w-4 h-4" />
          Add New Domain
        </Link>
      </div>

      {/* Domains List */}
      {domains.length === 0 ? (
        <div className="card p-12 text-center">
          <Globe className="w-16 h-16 text-gray-300 mx-auto mb-6" />
          <h2 className="text-xl font-semibold text-dark-900 mb-2">No Domains Yet</h2>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Get started by adding your first domain to create professional email addresses for your business.
          </p>
          <Link href="/dashboard/plans" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Choose a Plan & Add Domain
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {domains.map((domain) => (
            <div key={domain.id} className="card overflow-hidden">
              {/* Domain Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                      <Globe className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-dark-900">{domain.domain}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className={cn('badge', getStatusBadge(domain.status))}>
                          {domain.status === 'active' ? 'Active' : 
                           domain.status === 'pending_verification' ? 'Pending Setup' : 'Inactive'}
                        </span>
                        <span className="text-sm text-gray-500">
                          {domain.mailboxes?.length || 0} / {domain.mailbox_limit} mailboxes
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {domain.status === 'pending_verification' && (
                      <Link
                        href={`/dashboard/accounts/${domain.id}/setup`}
                        className="btn-primary flex items-center gap-2"
                      >
                        Complete Setup
                      </Link>
                    )}
                    {domain.status === 'active' && (
                      <>
                        <Link
                          href={`/dashboard/accounts/${domain.id}/mailboxes/new`}
                          className="btn-primary flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          Create Email
                        </Link>
                        <Link
                          href={`/webmail?domain=${domain.domain}`}
                          target="_blank"
                          className="btn-secondary flex items-center gap-2"
                        >
                          <Mail className="w-4 h-4" />
                          Webmail
                        </Link>
                      </>
                    )}
                    <Link
                      href={`/dashboard/accounts/${domain.id}`}
                      className="btn-ghost p-2"
                    >
                      <Settings className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Mailboxes List */}
              {domain.mailboxes && domain.mailboxes.length > 0 && (
                <div className="p-6 bg-gray-50/50">
                  <h4 className="text-sm font-medium text-gray-500 mb-4">Email Addresses</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {domain.mailboxes.map((mailbox: any) => (
                      <div
                        key={mailbox.id}
                        className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Mail className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-dark-900">
                              {mailbox.prefix}@{domain.domain}
                            </p>
                            <p className="text-sm text-gray-500">
                              {mailbox.storage_used || '0 MB'} used
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/webmail?email=${mailbox.prefix}@${domain.domain}`}
                            target="_blank"
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Open Webmail"
                          >
                            <ExternalLink className="w-4 h-4 text-gray-500" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>

                  {domain.mailboxes.length < domain.mailbox_limit && (
                    <Link
                      href={`/dashboard/accounts/${domain.id}/mailboxes/new`}
                      className="mt-4 flex items-center gap-2 text-primary-500 hover:text-primary-600 text-sm font-medium"
                    >
                      <Plus className="w-4 h-4" />
                      Create another email address
                    </Link>
                  )}
                </div>
              )}

              {/* Empty State for Mailboxes */}
              {domain.status === 'active' && (!domain.mailboxes || domain.mailboxes.length === 0) && (
                <div className="p-8 bg-gray-50/50 text-center">
                  <Mail className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No email addresses created yet</p>
                  <Link
                    href={`/dashboard/accounts/${domain.id}/mailboxes/new`}
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Create Your First Email
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
