'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Mail,
  Globe,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ExternalLink,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalDomains: 0,
    totalMailboxes: 0,
    activeMailboxes: 0,
    storageUsed: '0 GB',
  });
  const [domains, setDomains] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch domains
      const { data: domainsData } = await supabase
        .from('domains')
        .select('*, mailboxes(*)')
        .eq('user_id', user.id);

      if (domainsData) {
        setDomains(domainsData);
        
        const totalMailboxes = domainsData.reduce(
          (acc, domain) => acc + (domain.mailboxes?.length || 0),
          0
        );

        setStats({
          totalDomains: domainsData.length,
          totalMailboxes,
          activeMailboxes: totalMailboxes,
          storageUsed: `${(Math.random() * 10).toFixed(1)} GB`,
        });
      }

      // Fetch subscription
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single();

      setSubscription(subData);

      // Fetch recent activity
      const { data: activityData } = await supabase
        .from('activity_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentActivity(activityData || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Domains',
      value: stats.totalDomains,
      change: '+12%',
      changeType: 'positive',
      icon: Globe,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Mailboxes',
      value: stats.totalMailboxes,
      change: '+8%',
      changeType: 'positive',
      icon: Mail,
      color: 'bg-primary-500',
    },
    {
      title: 'Active Mailboxes',
      value: stats.activeMailboxes,
      change: '+5%',
      changeType: 'positive',
      icon: Users,
      color: 'bg-green-500',
    },
    {
      title: 'Storage Used',
      value: stats.storageUsed,
      change: '-2%',
      changeType: 'negative',
      icon: Clock,
      color: 'bg-purple-500',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back! Here's what's happening with your email hosting.</p>
        </div>
        <Link href="/dashboard/accounts/new" className="btn-primary flex items-center gap-2 w-fit">
          <Plus className="w-4 h-4" />
          Add New Domain
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div key={index} className="card p-5">
            <div className="flex items-start justify-between">
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${
                stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              }`}>
                {stat.changeType === 'positive' ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
                {stat.change}
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-dark-900">{stat.value}</h3>
              <p className="text-gray-500 text-sm">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Domains List */}
        <div className="lg:col-span-2 card">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-dark-900">Your Domains</h2>
              <Link href="/dashboard/accounts" className="text-primary-500 hover:text-primary-600 text-sm font-medium flex items-center gap-1">
                View All
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="p-5">
            {domains.length === 0 ? (
              <div className="text-center py-8">
                <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No domains yet</p>
                <Link href="/dashboard/accounts/new" className="btn-primary inline-flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Your First Domain
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {domains.slice(0, 5).map((domain) => (
                  <Link
                    key={domain.id}
                    href={`/dashboard/accounts/${domain.id}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Globe className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-dark-900">{domain.domain}</p>
                        <p className="text-sm text-gray-500">
                          {domain.mailboxes?.length || 0} mailboxes
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${
                        domain.status === 'active' ? 'badge-success' : 'badge-warning'
                      }`}>
                        {domain.status === 'active' ? 'Active' : 'Pending'}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Subscription & Quick Actions */}
        <div className="space-y-6">
          {/* Subscription Card */}
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-dark-900 mb-4">Your Plan</h2>
            {subscription ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Plan</span>
                  <span className="font-semibold text-dark-900 capitalize">{subscription.plan_id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Mailboxes</span>
                  <span className="font-semibold text-dark-900">{subscription.mailbox_count}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Next Billing</span>
                  <span className="font-semibold text-dark-900">
                    {formatDate(subscription.current_period_end)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-semibold text-dark-900">
                    {formatCurrency(subscription.amount)}
                  </span>
                </div>
                <Link href="/dashboard/billing" className="btn-secondary w-full text-center mt-4">
                  Manage Subscription
                </Link>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 mb-4">No active subscription</p>
                <Link href="/dashboard/plans" className="btn-primary">
                  Choose a Plan
                </Link>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-dark-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link
                href="/dashboard/accounts/new"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Plus className="w-5 h-5 text-primary-600" />
                </div>
                <span className="font-medium text-dark-800">Add New Domain</span>
              </Link>
              <Link
                href="/webmail"
                target="_blank"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <span className="font-medium text-dark-800">Open Webmail</span>
              </Link>
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-gray-600" />
                </div>
                <span className="font-medium text-dark-800">Account Settings</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-dark-900">Recent Activity</h2>
        </div>
        <div className="p-5">
          {recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activity.type === 'success' ? 'bg-green-100' :
                    activity.type === 'warning' ? 'bg-yellow-100' : 'bg-gray-100'
                  }`}>
                    {activity.type === 'success' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : activity.type === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-gray-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-dark-800">{activity.message}</p>
                    <p className="text-sm text-gray-500">{formatDate(activity.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
