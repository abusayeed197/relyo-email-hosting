'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Mail,
  Inbox,
  Send,
  FileText,
  Trash2,
  Star,
  Archive,
  Tag,
  Settings,
  Calendar,
  Users,
  Search,
  Plus,
  ChevronDown,
  MoreHorizontal,
  RefreshCw,
  Clock,
  Paperclip,
  X,
} from 'lucide-react';
import { cn, formatDate, getRelativeTime, getInitials } from '@/lib/utils';

// Mock email data
const mockEmails = [
  {
    id: '1',
    from: { name: 'John Smith', email: 'john@company.com' },
    subject: 'Project Update - Q1 Review',
    preview: 'Hi team, I wanted to share the latest updates on our Q1 progress. We have exceeded our targets...',
    date: new Date(Date.now() - 1000 * 60 * 30),
    read: false,
    starred: true,
    hasAttachment: true,
  },
  {
    id: '2',
    from: { name: 'Sarah Johnson', email: 'sarah@marketing.io' },
    subject: 'Marketing Campaign Results',
    preview: 'The latest campaign has shown impressive results. Click-through rates are up by 45%...',
    date: new Date(Date.now() - 1000 * 60 * 60 * 2),
    read: false,
    starred: false,
    hasAttachment: false,
  },
  {
    id: '3',
    from: { name: 'Tech Support', email: 'support@relyo.io' },
    subject: 'Your domain has been verified',
    preview: 'Great news! Your domain example.com has been successfully verified and is now active...',
    date: new Date(Date.now() - 1000 * 60 * 60 * 5),
    read: true,
    starred: false,
    hasAttachment: false,
  },
  {
    id: '4',
    from: { name: 'David Chen', email: 'david@startup.co' },
    subject: 'Partnership Opportunity',
    preview: 'I came across your company and I believe there is a great synergy between our products...',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24),
    read: true,
    starred: true,
    hasAttachment: true,
  },
  {
    id: '5',
    from: { name: 'HR Department', email: 'hr@company.com' },
    subject: 'Holiday Schedule 2026',
    preview: 'Please find attached the updated holiday schedule for 2026. Make sure to plan your leaves...',
    date: new Date(Date.now() - 1000 * 60 * 60 * 48),
    read: true,
    starred: false,
    hasAttachment: true,
  },
];

const folders = [
  { id: 'inbox', name: 'Inbox', icon: Inbox, count: 12 },
  { id: 'starred', name: 'Starred', icon: Star, count: 3 },
  { id: 'sent', name: 'Sent', icon: Send, count: 0 },
  { id: 'drafts', name: 'Drafts', icon: FileText, count: 2 },
  { id: 'archive', name: 'Archive', icon: Archive, count: 0 },
  { id: 'trash', name: 'Trash', icon: Trash2, count: 0 },
];

const labels = [
  { id: 'work', name: 'Work', color: 'bg-blue-500' },
  { id: 'personal', name: 'Personal', color: 'bg-green-500' },
  { id: 'important', name: 'Important', color: 'bg-red-500' },
  { id: 'finance', name: 'Finance', color: 'bg-yellow-500' },
];

export default function WebmailPage() {
  const searchParams = useSearchParams();
  const [activeFolder, setActiveFolder] = useState('inbox');
  const [activeTab, setActiveTab] = useState<'mail' | 'calendar' | 'contacts'>('mail');
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [emails, setEmails] = useState(mockEmails);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const currentEmail = emails.find(e => e.id === selectedEmail);

  const filteredEmails = emails.filter(email => {
    if (activeFolder === 'starred') return email.starred;
    return true;
  }).filter(email =>
    email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.from.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleStar = (emailId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEmails(emails.map(email =>
      email.id === emailId ? { ...email, starred: !email.starred } : email
    ));
  };

  const markAsRead = (emailId: string) => {
    setEmails(emails.map(email =>
      email.id === emailId ? { ...email, read: true } : email
    ));
  };

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        'bg-sidebar flex flex-col transition-all duration-300',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}>
        {/* Logo */}
        <div className="p-4 border-b border-gray-800">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <Mail className="w-6 h-6 text-white" />
            </div>
            {!sidebarCollapsed && (
              <span className="text-xl font-bold text-white">Relyo</span>
            )}
          </Link>
        </div>

        {/* Compose Button */}
        <div className="p-4">
          <button
            onClick={() => setShowCompose(true)}
            className={cn(
              'w-full bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2',
              sidebarCollapsed ? 'p-3' : 'py-3 px-4'
            )}
          >
            <Plus className="w-5 h-5" />
            {!sidebarCollapsed && <span>Compose</span>}
          </button>
        </div>

        {/* Main Tabs */}
        <div className="px-4 mb-4">
          <div className="flex bg-sidebar-hover rounded-xl p-1">
            <button
              onClick={() => setActiveTab('mail')}
              className={cn(
                'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
                activeTab === 'mail' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'
              )}
            >
              <Mail className="w-4 h-4" />
              {!sidebarCollapsed && 'Mail'}
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={cn(
                'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
                activeTab === 'calendar' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'
              )}
            >
              <Calendar className="w-4 h-4" />
              {!sidebarCollapsed && 'Calendar'}
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={cn(
                'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
                activeTab === 'contacts' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'
              )}
            >
              <Users className="w-4 h-4" />
              {!sidebarCollapsed && 'Contacts'}
            </button>
          </div>
        </div>

        {/* Folders */}
        {activeTab === 'mail' && (
          <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar">
            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => setActiveFolder(folder.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors',
                  activeFolder === folder.id
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-gray-400 hover:text-white hover:bg-sidebar-hover'
                )}
              >
                <folder.icon className="w-5 h-5 flex-shrink-0" />
                {!sidebarCollapsed && (
                  <>
                    <span className="flex-1 text-left">{folder.name}</span>
                    {folder.count > 0 && (
                      <span className="text-xs bg-gray-700 px-2 py-0.5 rounded-full">
                        {folder.count}
                      </span>
                    )}
                  </>
                )}
              </button>
            ))}

            {/* Labels */}
            {!sidebarCollapsed && (
              <div className="pt-4 mt-4 border-t border-gray-800">
                <p className="px-3 text-xs font-medium text-gray-500 uppercase mb-2">Labels</p>
                {labels.map((label) => (
                  <button
                    key={label.id}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-sidebar-hover transition-colors"
                  >
                    <div className={cn('w-3 h-3 rounded-full', label.color)} />
                    <span>{label.name}</span>
                  </button>
                ))}
              </div>
            )}
          </nav>
        )}

        {/* Settings */}
        <div className="p-4 border-t border-gray-800">
          <Link
            href="/dashboard/settings"
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-sidebar-hover transition-colors',
              sidebarCollapsed && 'justify-center'
            )}
          >
            <Settings className="w-5 h-5" />
            {!sidebarCollapsed && <span>Settings</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Search */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search emails..."
                  className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all bg-gray-50"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 ml-6">
              <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <RefreshCw className="w-5 h-5 text-gray-500" />
              </button>
              <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white font-semibold">
                JD
              </div>
            </div>
          </div>
        </header>

        {/* Email Content Area */}
        {activeTab === 'mail' && (
          <div className="flex-1 flex overflow-hidden">
            {/* Email List */}
            <div className={cn(
              'border-r border-gray-200 bg-white overflow-y-auto custom-scrollbar',
              selectedEmail ? 'w-96' : 'flex-1'
            )}>
              {/* List Header */}
              <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="text-sm font-medium text-gray-700 capitalize">{activeFolder}</span>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreHorizontal className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Email Items */}
              <div className="divide-y divide-gray-100">
                {filteredEmails.map((email) => (
                  <div
                    key={email.id}
                    onClick={() => {
                      setSelectedEmail(email.id);
                      markAsRead(email.id);
                    }}
                    className={cn(
                      'flex items-start gap-4 p-4 cursor-pointer transition-colors hover:bg-gray-50',
                      selectedEmail === email.id && 'bg-primary-50',
                      !email.read && 'bg-blue-50/50'
                    )}
                  >
                    <input type="checkbox" className="mt-1 rounded border-gray-300" onClick={e => e.stopPropagation()} />
                    
                    <button
                      onClick={(e) => toggleStar(email.id, e)}
                      className="mt-0.5"
                    >
                      <Star className={cn(
                        'w-5 h-5 transition-colors',
                        email.starred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-400'
                      )} />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={cn(
                          'text-sm truncate',
                          email.read ? 'text-gray-700' : 'font-semibold text-dark-900'
                        )}>
                          {email.from.name}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1 ml-2">
                          {email.hasAttachment && <Paperclip className="w-3 h-3" />}
                          {getRelativeTime(email.date)}
                        </span>
                      </div>
                      <p className={cn(
                        'text-sm truncate mb-1',
                        email.read ? 'text-gray-600' : 'font-medium text-dark-800'
                      )}>
                        {email.subject}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{email.preview}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Email View */}
            {selectedEmail && currentEmail && (
              <div className="flex-1 bg-white overflow-y-auto custom-scrollbar">
                {/* Email Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-start justify-between mb-4">
                    <h2 className="text-xl font-semibold text-dark-900">{currentEmail.subject}</h2>
                    <button
                      onClick={() => setSelectedEmail(null)}
                      className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold">
                        {getInitials(currentEmail.from.name)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-dark-900">{currentEmail.from.name}</span>
                        <span className="text-sm text-gray-500">&lt;{currentEmail.from.email}&gt;</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>to me</span>
                        <span>•</span>
                        <span>{formatDate(currentEmail.date)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => toggleStar(currentEmail.id, e)}
                        className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                      >
                        <Star className={cn(
                          'w-5 h-5',
                          currentEmail.starred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'
                        )} />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                        <Archive className="w-5 h-5 text-gray-400" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                        <Trash2 className="w-5 h-5 text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Email Body */}
                <div className="p-6">
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed">
                      {currentEmail.preview}
                    </p>
                    <p className="text-gray-700 leading-relaxed mt-4">
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                    </p>
                    <p className="text-gray-700 leading-relaxed mt-4">
                      Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                    </p>
                    <p className="text-gray-700 mt-6">
                      Best regards,<br />
                      {currentEmail.from.name}
                    </p>
                  </div>

                  {/* Attachments */}
                  {currentEmail.hasAttachment && (
                    <div className="mt-8 pt-6 border-t border-gray-100">
                      <h3 className="text-sm font-medium text-gray-700 mb-3">Attachments (1)</h3>
                      <div className="inline-flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-dark-900">Report_Q1_2026.pdf</p>
                          <p className="text-xs text-gray-500">2.4 MB</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Reply Section */}
                <div className="p-6 border-t border-gray-100">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <textarea
                      placeholder="Write a reply..."
                      className="w-full bg-transparent border-none focus:ring-0 resize-none text-gray-700 placeholder-gray-400"
                      rows={3}
                    />
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                          <Paperclip className="w-5 h-5 text-gray-500" />
                        </button>
                      </div>
                      <button className="btn-primary flex items-center gap-2">
                        <Send className="w-4 h-4" />
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <div className="flex-1 p-6 overflow-auto">
            <CalendarView />
          </div>
        )}

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="flex-1 p-6 overflow-auto">
            <ContactsView />
          </div>
        )}
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <ComposeModal onClose={() => setShowCompose(false)} />
      )}
    </div>
  );
}

// Calendar Component
function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const events = [
    { date: 15, title: 'Team Meeting', time: '10:00 AM', color: 'bg-blue-500' },
    { date: 18, title: 'Project Deadline', time: '5:00 PM', color: 'bg-red-500' },
    { date: 22, title: 'Client Call', time: '2:00 PM', color: 'bg-green-500' },
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <div className="card p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-dark-900">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ChevronDown className="w-5 h-5 text-gray-500 rotate-90" />
          </button>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ChevronDown className="w-5 h-5 text-gray-500 -rotate-90" />
          </button>
        </div>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {/* Empty cells for days before first day of month */}
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} className="h-24" />
        ))}
        
        {/* Days of the month */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isToday = day === new Date().getDate() && 
                         currentDate.getMonth() === new Date().getMonth() &&
                         currentDate.getFullYear() === new Date().getFullYear();
          const dayEvents = events.filter(e => e.date === day);
          
          return (
            <div
              key={day}
              className={cn(
                'h-24 p-2 rounded-xl border border-gray-100 hover:border-primary-200 transition-colors cursor-pointer',
                isToday && 'bg-primary-50 border-primary-300'
              )}
            >
              <span className={cn(
                'text-sm font-medium',
                isToday ? 'text-primary-600' : 'text-dark-700'
              )}>
                {day}
              </span>
              <div className="mt-1 space-y-1">
                {dayEvents.map((event, idx) => (
                  <div
                    key={idx}
                    className={cn('text-xs text-white px-1.5 py-0.5 rounded truncate', event.color)}
                  >
                    {event.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Contacts Component
function ContactsView() {
  const contacts = [
    { id: '1', name: 'John Smith', email: 'john@company.com', phone: '+1 234 567 890', company: 'Acme Corp' },
    { id: '2', name: 'Sarah Johnson', email: 'sarah@marketing.io', phone: '+1 345 678 901', company: 'Marketing Pro' },
    { id: '3', name: 'David Chen', email: 'david@startup.co', phone: '+1 456 789 012', company: 'StartupX' },
    { id: '4', name: 'Emily Brown', email: 'emily@design.studio', phone: '+1 567 890 123', company: 'Design Studio' },
    { id: '5', name: 'Michael Lee', email: 'michael@tech.io', phone: '+1 678 901 234', company: 'TechCorp' },
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-dark-900">Contacts</h2>
        <button
          onClick={() => setShowAddContact(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Contact
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search contacts..."
          className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
        />
      </div>

      {/* Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredContacts.map(contact => (
          <div key={contact.id} className="card p-5 hover:shadow-card-hover transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-semibold">
                  {getInitials(contact.name)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-dark-900 truncate">{contact.name}</h3>
                <p className="text-sm text-gray-500 truncate">{contact.company}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="truncate">{contact.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>{contact.phone}</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
              <button className="flex-1 btn-secondary py-2 text-sm">
                <Mail className="w-4 h-4 mx-auto" />
              </button>
              <button className="flex-1 btn-ghost py-2 text-sm">
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Compose Modal Component
function ComposeModal({ onClose }: { onClose: () => void }) {
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-dark-900">New Message</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          <div>
            <input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="To"
              className="w-full px-4 py-3 border-b border-gray-200 focus:border-primary-500 outline-none transition-colors"
            />
          </div>
          <div>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="w-full px-4 py-3 border-b border-gray-200 focus:border-primary-500 outline-none transition-colors"
            />
          </div>
          <div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message..."
              className="w-full h-64 px-4 py-3 resize-none outline-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <Paperclip className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="btn-ghost">
              Discard
            </button>
            <button className="btn-primary flex items-center gap-2">
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
