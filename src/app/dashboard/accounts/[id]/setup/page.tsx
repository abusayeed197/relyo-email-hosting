'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Globe,
  Copy,
  Check,
  RefreshCw,
  ArrowRight,
  AlertCircle,
  CheckCircle,
  Server,
  Shield,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

interface DNSRecord {
  type: string;
  host: string;
  value: string;
  priority?: number;
  verified?: boolean;
}

export default function DomainSetupPage() {
  const params = useParams();
  const router = useRouter();
  const [domain, setDomain] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const dnsRecords: DNSRecord[] = domain ? [
    {
      type: 'MX',
      host: '@',
      value: `mail.${domain.domain}`,
      priority: 10,
      verified: false,
    },
    {
      type: 'TXT',
      host: '@',
      value: `v=spf1 include:mail.${domain.domain} ~all`,
      verified: false,
    },
    {
      type: 'TXT',
      host: '_dmarc',
      value: `v=DMARC1; p=quarantine; rua=mailto:dmarc@${domain.domain}`,
      verified: false,
    },
    {
      type: 'CNAME',
      host: 'mail',
      value: process.env.NEXT_PUBLIC_MAIL_SERVER || 'mail.relyo.io',
      verified: false,
    },
    {
      type: 'TXT',
      host: 'relyo._domainkey',
      value: `v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC...`,
      verified: false,
    },
  ] : [];

  useEffect(() => {
    fetchDomain();
  }, [params.id]);

  const fetchDomain = async () => {
    try {
      const { data, error } = await supabase
        .from('domains')
        .select('*')
        .eq('id', params.id)
        .single();

      if (error) throw error;
      setDomain(data);
    } catch (error) {
      console.error('Error fetching domain:', error);
      toast.error('Failed to load domain');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const verifyDNS = async () => {
    setVerifying(true);
    try {
      // In production, this would verify DNS records
      // For demo, we'll simulate verification
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Update domain status
      const { error } = await supabase
        .from('domains')
        .update({ status: 'active' })
        .eq('id', domain.id);

      if (error) throw error;

      // Log activity
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('activity_log').insert({
          user_id: user.id,
          type: 'success',
          message: `Domain ${domain.domain} verified successfully`,
        });
      }

      toast.success('Domain verified successfully!');
      router.push(`/dashboard/accounts/${domain.id}`);
    } catch (error) {
      toast.error('Verification failed. Please check your DNS settings.');
    } finally {
      setVerifying(false);
    }
  };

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
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 fade-in">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Globe className="w-8 h-8 text-primary-600" />
        </div>
        <h1 className="text-2xl font-bold text-dark-900 mb-2">Setup Your Domain</h1>
        <p className="text-gray-500">
          Configure DNS records for <span className="font-semibold text-dark-900">{domain.domain}</span>
        </p>
      </div>

      {/* Instructions */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-dark-900 mb-2">How to Configure DNS</h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-600 text-sm">
              <li>Log in to your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.)</li>
              <li>Navigate to DNS settings or DNS management</li>
              <li>Add the following DNS records exactly as shown below</li>
              <li>Wait 5-10 minutes for DNS propagation</li>
              <li>Click "Verify DNS Records" button below</li>
            </ol>
          </div>
        </div>
      </div>

      {/* DNS Records Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-dark-900">DNS Records to Add</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Type</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Host/Name</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Value/Target</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Priority</th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {dnsRecords.map((record, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className={cn(
                      'inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium',
                      record.type === 'MX' ? 'bg-purple-100 text-purple-700' :
                      record.type === 'TXT' ? 'bg-blue-100 text-blue-700' :
                      record.type === 'CNAME' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    )}>
                      {record.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">{record.host}</code>
                  </td>
                  <td className="px-6 py-4">
                    <div className="max-w-xs">
                      <code className="text-sm break-all text-gray-700">{record.value}</code>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {record.priority || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => copyToClipboard(record.value, index)}
                      className="flex items-center gap-2 text-primary-500 hover:text-primary-600 text-sm font-medium"
                    >
                      {copiedIndex === index ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Descriptions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <Server className="w-5 h-5 text-purple-500" />
            <h3 className="font-semibold text-dark-900">MX Record</h3>
          </div>
          <p className="text-sm text-gray-600">
            Routes emails to your mail server. This is essential for receiving emails.
          </p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-dark-900">SPF Record</h3>
          </div>
          <p className="text-sm text-gray-600">
            Prevents email spoofing by specifying which servers can send emails for your domain.
          </p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold text-dark-900">DMARC Record</h3>
          </div>
          <p className="text-sm text-gray-600">
            Provides instructions on handling emails that fail authentication checks.
          </p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-dark-900">DKIM Record</h3>
          </div>
          <p className="text-sm text-gray-600">
            Adds a digital signature to emails, verifying they haven't been modified.
          </p>
        </div>
      </div>

      {/* Verify Button */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-semibold text-dark-900 mb-1">Ready to Verify?</h3>
            <p className="text-sm text-gray-500">
              After adding all DNS records, click verify to complete the setup.
            </p>
          </div>
          <button
            onClick={verifyDNS}
            disabled={verifying}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            {verifying ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Verify DNS Records
              </>
            )}
          </button>
        </div>
      </div>

      {/* Skip for Demo */}
      <div className="text-center">
        <button
          onClick={() => {
            toast.success('Skipped DNS verification (Demo mode)');
            supabase
              .from('domains')
              .update({ status: 'active' })
              .eq('id', domain.id)
              .then(() => {
                router.push(`/dashboard/accounts/${domain.id}`);
              });
          }}
          className="text-gray-500 hover:text-gray-700 text-sm"
        >
          Skip verification for demo →
        </button>
      </div>
    </div>
  );
}
