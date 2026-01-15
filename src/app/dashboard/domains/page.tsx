'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Copy, 
  ExternalLink, 
  Globe, 
  Mail, 
  CheckCircle,
  AlertCircle,
  Clock,
  MoreVertical,
  Trash2,
  Settings,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { formatDate, truncate, copyToClipboard } from '@/lib/utils';

interface Domain {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'error';
  verified_at: string | null;
  mailbox_count: number;
  created_at: string;
}

export default function DomainsPage() {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchDomains();
  }, []);

  const fetchDomains = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('domains')
        .select('*, mailboxes(count)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setDomains(data.map(d => ({
          ...d,
          mailbox_count: d.mailboxes?.[0]?.count || 0
        })));
      }
    } catch (error) {
      console.error('Error fetching domains:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain) return;

    setAdding(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('domains')
        .insert({
          user_id: user.id,
          name: newDomain.toLowerCase().trim(),
          status: 'pending'
        });

      if (error) throw error;

      setShowAddModal(false);
      setNewDomain('');
      fetchDomains();
    } catch (error) {
      console.error('Error adding domain:', error);
    } finally {
      setAdding(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
            <CheckCircle className="w-3.5 h-3.5" />
            Active
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
            <Clock className="w-3.5 h-3.5" />
            Pending DNS
          </span>
        );
      case 'error':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            Error
          </span>
        );
      default:
        return null;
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
    <div className="max-w-5xl mx-auto space-y-6 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Domains</h1>
          <p className="text-gray-500">Manage your email domains</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Domain
        </button>
      </div>

      {/* Domains List */}
      {domains.length === 0 ? (
        <div className="card p-12 text-center">
          <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-dark-900 mb-2">No domains yet</h3>
          <p className="text-gray-500 mb-6">Add your first domain to start creating email accounts</p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Your First Domain
          </button>
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {domains.map((domain) => (
            <div key={domain.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center text-white font-semibold">
                    {domain.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-dark-900">{domain.name}</h3>
                      {getStatusBadge(domain.status)}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        {domain.mailbox_count} mailbox{domain.mailbox_count !== 1 ? 'es' : ''}
                      </span>
                      <span>Added {formatDate(domain.created_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {domain.status === 'pending' && (
                    <Link
                      href={`/dashboard/accounts/${domain.id}/setup`}
                      className="btn-secondary text-sm"
                    >
                      Configure DNS
                    </Link>
                  )}
                  <Link
                    href={`/dashboard/accounts/${domain.id}/mailboxes`}
                    className="btn-ghost text-sm"
                  >
                    <Mail className="w-4 h-4" />
                    Mailboxes
                  </Link>
                  <Link
                    href={`/dashboard/accounts/${domain.id}/setup`}
                    className="p-2 text-gray-500 hover:text-dark-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Settings className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Domain Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <h2 className="text-xl font-semibold text-dark-900 mb-4">Add New Domain</h2>
            
            <form onSubmit={handleAddDomain}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Domain Name
                </label>
                <input
                  type="text"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  placeholder="example.com"
                  className="input-field"
                  required
                />
                <p className="text-sm text-gray-500 mt-1.5">
                  Enter your domain name without www or http://
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-amber-800">
                  <strong>Note:</strong> After adding your domain, you'll need to configure DNS records 
                  with your domain registrar to verify ownership and enable email delivery.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding || !newDomain}
                  className="btn-primary flex-1"
                >
                  {adding ? 'Adding...' : 'Add Domain'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
