'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  Mail, 
  Plus, 
  Search, 
  MoreVertical,
  Trash2,
  Edit,
  Key,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  User,
  Clock
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate, formatBytes } from '@/lib/utils';

interface Mailbox {
  id: string;
  email: string;
  display_name: string;
  quota: number;
  used_quota: number;
  status: 'active' | 'suspended';
  created_at: string;
}

interface Domain {
  id: string;
  name: string;
  status: string;
}

export default function MailboxesPage() {
  const params = useParams();
  const domainId = params.id as string;

  const [domain, setDomain] = useState<Domain | null>(null);
  const [mailboxes, setMailboxes] = useState<Mailbox[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMailbox, setSelectedMailbox] = useState<Mailbox | null>(null);

  useEffect(() => {
    fetchData();
  }, [domainId]);

  const fetchData = async () => {
    try {
      // Fetch domain
      const { data: domainData } = await supabase
        .from('domains')
        .select('*')
        .eq('id', domainId)
        .single();

      setDomain(domainData);

      // Fetch mailboxes
      const { data: mailboxData } = await supabase
        .from('mailboxes')
        .select('*')
        .eq('domain_id', domainId)
        .order('created_at', { ascending: false });

      setMailboxes(mailboxData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMailbox = async () => {
    if (!selectedMailbox) return;

    try {
      const { error } = await supabase
        .from('mailboxes')
        .delete()
        .eq('id', selectedMailbox.id);

      if (error) throw error;

      setShowDeleteModal(false);
      setSelectedMailbox(null);
      fetchData();
    } catch (error) {
      console.error('Error deleting mailbox:', error);
    }
  };

  const filteredMailboxes = mailboxes.filter(m => 
    m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.display_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!domain) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Domain not found</p>
        <Link href="/dashboard/accounts" className="text-primary-500 hover:underline mt-2 inline-block">
          Back to accounts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Link 
          href="/dashboard/accounts" 
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-dark-900">{domain.name}</h1>
          <p className="text-gray-500">Manage mailboxes for this domain</p>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search mailboxes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
          />
        </div>
        <Link 
          href={`/dashboard/accounts/${domainId}/mailboxes/new`}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Mailbox
        </Link>
      </div>

      {/* Mailboxes List */}
      {filteredMailboxes.length === 0 ? (
        <div className="card p-12 text-center">
          <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-dark-900 mb-2">
            {searchQuery ? 'No mailboxes found' : 'No mailboxes yet'}
          </h3>
          <p className="text-gray-500 mb-6">
            {searchQuery 
              ? 'Try adjusting your search query' 
              : 'Create your first email account for this domain'}
          </p>
          {!searchQuery && (
            <Link 
              href={`/dashboard/accounts/${domainId}/mailboxes/new`}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create First Mailbox
            </Link>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
            <div className="col-span-5">Email</div>
            <div className="col-span-2">Storage</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Created</div>
            <div className="col-span-1"></div>
          </div>
          
          <div className="divide-y divide-gray-100">
            {filteredMailboxes.map((mailbox) => (
              <div key={mailbox.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-gray-50 transition-colors">
                <div className="col-span-5 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white font-medium">
                    {mailbox.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-dark-900">{mailbox.email}</p>
                    <p className="text-sm text-gray-500">{mailbox.display_name}</p>
                  </div>
                </div>
                
                <div className="col-span-2">
                  <div className="text-sm">
                    <span className="text-dark-900">{formatBytes(mailbox.used_quota)}</span>
                    <span className="text-gray-400"> / </span>
                    <span className="text-gray-500">{formatBytes(mailbox.quota)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1.5">
                    <div 
                      className="bg-primary-500 h-1.5 rounded-full"
                      style={{ width: `${Math.min((mailbox.used_quota / mailbox.quota) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                
                <div className="col-span-2">
                  {mailbox.status === 'active' ? (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium w-fit">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium w-fit">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Suspended
                    </span>
                  )}
                </div>
                
                <div className="col-span-2 text-sm text-gray-500">
                  {formatDate(mailbox.created_at)}
                </div>
                
                <div className="col-span-1 flex justify-end">
                  <div className="relative group">
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <MoreVertical className="w-5 h-5 text-gray-500" />
                    </button>
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                      <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Key className="w-4 h-4" />
                        Reset Password
                      </button>
                      <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Edit className="w-4 h-4" />
                        Edit Settings
                      </button>
                      <hr className="my-2 border-gray-100" />
                      <button 
                        onClick={() => {
                          setSelectedMailbox(mailbox);
                          setShowDeleteModal(true);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Mailbox
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedMailbox && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-dark-900">Delete Mailbox</h2>
                <p className="text-gray-500 text-sm">This action cannot be undone</p>
              </div>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{selectedMailbox.email}</strong>? 
              All emails and data associated with this mailbox will be permanently deleted.
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteMailbox}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 px-4 rounded-xl font-medium transition-colors"
              >
                Delete Mailbox
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
