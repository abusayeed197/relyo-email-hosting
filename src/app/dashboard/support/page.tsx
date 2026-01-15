'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LifeBuoy, 
  MessageSquare, 
  FileText, 
  ExternalLink,
  Send,
  ChevronDown,
  ChevronRight,
  Search,
  Book,
  Video,
  Mail
} from 'lucide-react';

const faqs = [
  {
    question: "How do I set up my domain for email hosting?",
    answer: "After purchasing a plan, go to your Dashboard → Accounts → Add Domain. You'll then need to configure DNS records (MX, SPF, DKIM, DMARC) with your domain registrar. Our system will guide you through each step and verify the configuration automatically."
  },
  {
    question: "How many mailboxes can I create?",
    answer: "The number of mailboxes depends on your subscription plan. Starter plan supports 1-5 mailboxes, Professional supports 1-20, and Enterprise supports 1-30 mailboxes per domain."
  },
  {
    question: "Can I access my email from any device?",
    answer: "Yes! You can access your email through our webmail interface from any browser, or configure your email client (Outlook, Apple Mail, Thunderbird) using IMAP/POP3 settings provided in your dashboard."
  },
  {
    question: "How do I configure my email client?",
    answer: "Go to Dashboard → Settings → Email Client Setup for detailed instructions. Use mail.yourdomain.com for both incoming (IMAP: 993, POP3: 995) and outgoing (SMTP: 587) servers with SSL/TLS enabled."
  },
  {
    question: "What happens if I exceed my storage quota?",
    answer: "When you reach your storage limit, new emails may bounce back to senders. We recommend regularly archiving or deleting unnecessary emails, or upgrading to a higher plan for more storage."
  },
  {
    question: "How do I migrate emails from another provider?",
    answer: "You can import emails via IMAP by configuring your old email account in the webmail settings. Alternatively, contact our support team for assisted migration services for large mailboxes."
  },
  {
    question: "Is my data secure?",
    answer: "Absolutely. We use end-to-end encryption, SSL/TLS for all connections, and store data in secure data centers with regular backups. We're compliant with industry security standards."
  },
  {
    question: "How do I add SPF, DKIM, and DMARC records?",
    answer: "After adding your domain, go to Dashboard → Accounts → Your Domain → DNS Setup. You'll see all required DNS records with copy buttons. Add these records to your domain registrar's DNS settings."
  }
];

const articles = [
  {
    title: "Getting Started Guide",
    description: "Learn the basics of setting up your email hosting",
    icon: Book,
    link: "#"
  },
  {
    title: "DNS Configuration",
    description: "Complete guide to setting up DNS records",
    icon: FileText,
    link: "#"
  },
  {
    title: "Email Client Setup",
    description: "Configure Outlook, Apple Mail, and more",
    icon: Mail,
    link: "#"
  },
  {
    title: "Video Tutorials",
    description: "Step-by-step video guides",
    icon: Video,
    link: "#"
  }
];

export default function SupportPage() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketCategory, setTicketCategory] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    setSubmitting(false);
    setSubmitted(true);
    setTicketSubject('');
    setTicketMessage('');
    setTicketCategory('general');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-dark-900 mb-2">Help & Support</h1>
        <p className="text-gray-500 text-lg">Find answers or get in touch with our team</p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {articles.map((article, index) => (
          <Link 
            key={index}
            href={article.link}
            className="card p-4 hover:shadow-lg transition-all group"
          >
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-primary-500 transition-colors">
              <article.icon className="w-5 h-5 text-primary-500 group-hover:text-white transition-colors" />
            </div>
            <h3 className="font-semibold text-dark-900 mb-1">{article.title}</h3>
            <p className="text-sm text-gray-500">{article.description}</p>
          </Link>
        ))}
      </div>

      {/* FAQ Section */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-semibold text-dark-900">Frequently Asked Questions</h2>
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((faq, index) => (
            <div key={index} className="border border-gray-100 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-medium text-dark-900">{faq.question}</span>
                {expandedFaq === index ? (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-gray-500" />
                )}
              </button>
              {expandedFaq === index && (
                <div className="px-4 pb-4 text-gray-600 fade-in">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredFaqs.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No FAQs found matching your search</p>
          </div>
        )}
      </div>

      {/* Contact Support */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Form */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-xl font-semibold text-dark-900 mb-6">Submit a Support Ticket</h2>
          
          {submitted ? (
            <div className="text-center py-8 fade-in">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-dark-900 mb-2">Ticket Submitted!</h3>
              <p className="text-gray-500 mb-4">
                We've received your message and will respond within 24 hours.
              </p>
              <button 
                onClick={() => setSubmitted(false)}
                className="btn-secondary"
              >
                Submit Another Ticket
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitTicket} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Category
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="input-field"
                >
                  <option value="general">General Inquiry</option>
                  <option value="technical">Technical Support</option>
                  <option value="billing">Billing Issue</option>
                  <option value="dns">DNS Configuration</option>
                  <option value="migration">Email Migration</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Brief description of your issue"
                  className="input-field"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Message
                </label>
                <textarea
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe your issue in detail..."
                  rows={6}
                  className="input-field resize-none"
                  required
                />
              </div>
              
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Ticket
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-900">Live Chat</h3>
                <p className="text-sm text-gray-500">Available 9 AM - 6 PM IST</p>
              </div>
            </div>
            <button className="btn-secondary w-full">
              Start Chat
            </button>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-900">Email Support</h3>
                <p className="text-sm text-gray-500">support@relyo.io</p>
              </div>
            </div>
            <a href="mailto:support@relyo.io" className="btn-secondary w-full text-center">
              Send Email
            </a>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-900">Documentation</h3>
                <p className="text-sm text-gray-500">Detailed guides & tutorials</p>
              </div>
            </div>
            <button className="btn-secondary w-full flex items-center justify-center gap-2">
              View Docs
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
