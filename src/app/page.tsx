import Link from 'next/link';
import { Mail, Shield, Zap, Globe, Clock, Lock, CheckCircle, ArrowRight, Star } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-dark-900">Relyo</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-gray-600 hover:text-dark-900 transition-colors">Features</Link>
              <Link href="#pricing" className="text-gray-600 hover:text-dark-900 transition-colors">Pricing</Link>
              <Link href="#faq" className="text-gray-600 hover:text-dark-900 transition-colors">FAQ</Link>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/auth/login" className="text-gray-600 hover:text-dark-900 font-medium transition-colors">
                Sign In
              </Link>
              <Link href="/auth/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-600 rounded-full text-sm font-medium mb-6">
              <Star className="w-4 h-4" />
              Professional Email Hosting Made Simple
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-dark-900 mb-6 leading-tight">
              Professional Email
              <span className="text-primary-500"> for Your Business</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Create custom email addresses with your domain. Secure, reliable, and easy to manage. 
              Everything you need for professional business communication.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/register" className="btn-primary text-lg px-8 py-4 flex items-center gap-2">
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="#features" className="btn-secondary text-lg px-8 py-4">
                Learn More
              </Link>
            </div>

            <div className="flex items-center justify-center gap-8 mt-12 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                No credit card required
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                14-day free trial
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                Cancel anytime
              </div>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 pointer-events-none" />
            <div className="bg-gradient-to-br from-dark-900 to-dark-800 rounded-2xl shadow-2xl overflow-hidden border border-dark-700">
              <div className="flex items-center gap-2 px-4 py-3 bg-dark-800 border-b border-dark-700">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
              </div>
              <div className="p-8 text-center text-gray-400">
                <Mail className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Beautiful Dashboard Preview</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-dark-900 mb-4">Everything You Need</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Professional email hosting with all the features your business needs to succeed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Globe,
                title: "Custom Domain Email",
                description: "Create professional email addresses like you@yourbusiness.com that match your brand."
              },
              {
                icon: Shield,
                title: "Enterprise Security",
                description: "End-to-end encryption, spam filtering, and advanced security to protect your communications."
              },
              {
                icon: Zap,
                title: "Lightning Fast",
                description: "High-performance servers ensure your emails are delivered instantly, every time."
              },
              {
                icon: Clock,
                title: "99.9% Uptime",
                description: "Reliable infrastructure with guaranteed uptime so you never miss an important email."
              },
              {
                icon: Mail,
                title: "Webmail Access",
                description: "Access your email from anywhere with our beautiful, feature-rich webmail interface."
              },
              {
                icon: Lock,
                title: "Privacy First",
                description: "Your data stays yours. We never sell your information or read your emails."
              }
            ].map((feature, index) => (
              <div key={index} className="card p-6 hover:shadow-lg transition-all group">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-500 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary-500 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-semibold text-dark-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-cream-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-dark-900 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose the plan that fits your needs. No hidden fees, no surprises.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: "Starter",
                price: "₹99",
                period: "/mailbox/month",
                description: "Perfect for individuals",
                features: ["1-5 Mailboxes", "5GB Storage per mailbox", "Webmail access", "Basic support"],
                popular: false
              },
              {
                name: "Professional",
                price: "₹149",
                period: "/mailbox/month",
                description: "Best for small teams",
                features: ["1-20 Mailboxes", "25GB Storage per mailbox", "Priority support", "Calendar & Contacts", "Custom filters"],
                popular: true
              },
              {
                name: "Enterprise",
                price: "₹249",
                period: "/mailbox/month",
                description: "For large organizations",
                features: ["1-30 Mailboxes", "100GB Storage per mailbox", "24/7 Dedicated support", "Advanced security", "API access"],
                popular: false
              }
            ].map((plan, index) => (
              <div 
                key={index} 
                className={`card p-6 ${plan.popular ? 'ring-2 ring-primary-500 relative' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-500 text-white text-sm font-medium rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-xl font-semibold text-dark-900 mb-2">{plan.name}</h3>
                <p className="text-gray-500 text-sm mb-4">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-dark-900">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-600">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link 
                  href="/auth/register" 
                  className={plan.popular ? 'btn-primary w-full text-center' : 'btn-secondary w-full text-center'}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary-500 to-primary-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-white/80 mb-8">
            Join thousands of businesses that trust Relyo for their email hosting.
          </p>
          <Link href="/auth/register" className="inline-flex items-center gap-2 bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-colors">
            Start Your Free Trial
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-dark-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">Relyo</span>
            </div>
            
            <div className="flex items-center gap-8 text-gray-400">
              <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms</Link>
              <Link href="#" className="hover:text-white transition-colors">Support</Link>
            </div>
            
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} Relyo. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
