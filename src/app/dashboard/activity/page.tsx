'use client';

import { useState, useEffect } from 'react';
import { 
  Activity, 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  MapPin,
  Monitor,
  LogIn,
  LogOut,
  Key,
  Mail,
  Settings,
  ChevronRight
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';

interface ActivityLog {
  id: string;
  action: string;
  details: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

const getActionIcon = (action: string) => {
  switch (action) {
    case 'login':
      return <LogIn className="w-5 h-5 text-green-600" />;
    case 'logout':
      return <LogOut className="w-5 h-5 text-gray-600" />;
    case 'password_change':
      return <Key className="w-5 h-5 text-blue-600" />;
    case 'mailbox_create':
      return <Mail className="w-5 h-5 text-primary-500" />;
    case 'settings_update':
      return <Settings className="w-5 h-5 text-purple-600" />;
    case 'security_alert':
      return <AlertTriangle className="w-5 h-5 text-red-600" />;
    default:
      return <Activity className="w-5 h-5 text-gray-600" />;
  }
};

const getActionBg = (action: string) => {
  switch (action) {
    case 'login':
      return 'bg-green-100';
    case 'logout':
      return 'bg-gray-100';
    case 'password_change':
      return 'bg-blue-100';
    case 'mailbox_create':
      return 'bg-primary-100';
    case 'settings_update':
      return 'bg-purple-100';
    case 'security_alert':
      return 'bg-red-100';
    default:
      return 'bg-gray-100';
  }
};

// Mock data for demonstration
const mockLogs: ActivityLog[] = [
  {
    id: '1',
    action: 'login',
    details: 'Successful login from Chrome on Windows',
    ip_address: '103.156.XX.XX',
    user_agent: 'Chrome 120 on Windows 11',
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    action: 'mailbox_create',
    details: 'Created mailbox: contact@yourdomain.com',
    ip_address: '103.156.XX.XX',
    user_agent: 'Chrome 120 on Windows 11',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '3',
    action: 'password_change',
    details: 'Password changed successfully',
    ip_address: '103.156.XX.XX',
    user_agent: 'Chrome 120 on Windows 11',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '4',
    action: 'settings_update',
    details: 'Updated profile settings',
    ip_address: '103.156.XX.XX',
    user_agent: 'Chrome 120 on Windows 11',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '5',
    action: 'login',
    details: 'Successful login from Safari on iPhone',
    ip_address: '103.156.XX.XX',
    user_agent: 'Safari on iOS 17',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const activeSessions = [
  {
    id: '1',
    device: 'Chrome on Windows',
    location: 'Mumbai, India',
    ip: '103.156.XX.XX',
    lastActive: 'Active now',
    current: true
  },
  {
    id: '2',
    device: 'Safari on iPhone',
    location: 'Delhi, India',
    ip: '49.36.XX.XX',
    lastActive: '2 hours ago',
    current: false
  }
];

export default function ActivityPage() {
  const [logs, setLogs] = useState<ActivityLog[]>(mockLogs);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.action === filter);

  return (
    <div className="max-w-5xl mx-auto space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-900">Activity Log</h1>
        <p className="text-gray-500">Monitor your account activity and security events</p>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Security Status</p>
              <p className="font-semibold text-green-600">Good</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Monitor className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Sessions</p>
              <p className="font-semibold text-dark-900">{activeSessions.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Last Login</p>
              <p className="font-semibold text-dark-900">Just now</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="card">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-dark-900">Active Sessions</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {activeSessions.map((session) => (
            <div key={session.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Monitor className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-dark-900">{session.device}</p>
                    {session.current && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                        This device
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {session.location}
                    </span>
                    <span>{session.ip}</span>
                    <span>{session.lastActive}</span>
                  </div>
                </div>
              </div>
              {!session.current && (
                <button className="text-red-500 hover:text-red-600 text-sm font-medium">
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Activity Log */}
      <div className="card">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-semibold text-dark-900">Recent Activity</h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          >
            <option value="all">All Activity</option>
            <option value="login">Logins</option>
            <option value="password_change">Password Changes</option>
            <option value="mailbox_create">Mailbox Created</option>
            <option value="settings_update">Settings</option>
            <option value="security_alert">Security Alerts</option>
          </select>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredLogs.map((log) => (
            <div key={log.id} className="p-5 flex items-start gap-4 hover:bg-gray-50 transition-colors">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getActionBg(log.action)}`}>
                {getActionIcon(log.action)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-dark-900 capitalize">
                  {log.action.replace('_', ' ')}
                </p>
                <p className="text-sm text-gray-500 mt-0.5">{log.details}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mt-2">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDate(log.created_at)}
                  </span>
                  <span>IP: {log.ip_address}</span>
                  <span>{log.user_agent}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredLogs.length === 0 && (
          <div className="p-8 text-center">
            <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No activity found</p>
          </div>
        )}

        <div className="p-5 border-t border-gray-100 text-center">
          <button className="text-primary-500 hover:text-primary-600 text-sm font-medium inline-flex items-center gap-1">
            View All Activity
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
