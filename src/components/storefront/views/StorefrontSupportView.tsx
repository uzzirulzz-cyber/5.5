import React, { useState } from 'react';
import {
  LifeBuoy,
  MessageSquare,
  Mail,
  Send,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ExternalLink,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';

export const StorefrontSupportView: React.FC = () => {
  const { customer } = useStorefront();

  const [name, setName] = useState(customer?.name || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [orderNumber, setOrderNumber] = useState('');
  const [subject, setSubject] = useState('License Activation Help');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How fast will I receive my digital license or IPTV playlist?',
      a: 'All digital licenses, M3U playlist URLs, and AI developer credentials are automated 24/7 and delivered immediately (in under 5 seconds) to your on-screen order confirmation page, your registered email address, and your PlayBeat Customer License Vault.'
    },
    {
      q: 'How do I set up my IPTV Stream on a Firestick or Smart TV?',
      a: 'Download apps like IPTV Smarters Pro, TiviMate, or XCIPTV on your device. Use the XC API credentials (Server URL, Username, Password) or M3U Playlist link displayed inside your Customer License Vault.'
    },
    {
      q: 'What is the warranty and return policy on 4K Smart Projectors?',
      a: 'All PlayBeat CinemaMaster projectors include an official 1-Year Manufacturer Warranty, 100% genuine replacement support, and 7-day hassle-free returns if any hardware defects occur.'
    },
    {
      q: 'Which payment methods are accepted in Pakistan and internationally?',
      a: 'We accept Stripe (Visa/Mastercard/Apple Pay) worldwide, as well as JazzCash, EasyPaisa, and Direct Bank Wire across Pakistan with instant automated payment validation.'
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setMessage('');
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-12 select-none">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-400">
          <LifeBuoy className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">PlayBeat 24/7 Concierge & Help Desk</h1>
        <p className="text-xs text-slate-400">
          We are available 24 hours a day, 7 days a week for immediate key activations and projector support.
        </p>
      </div>

      {/* 3 Quick Channels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href="https://wa.me/923005511223?text=Hi%20PlayBeat%20Support,%20I%20need%20assistance"
          target="_blank"
          rel="noopener noreferrer"
          className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-800/60 hover:bg-emerald-900/40 text-left space-y-2 transition-all group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <ExternalLink className="w-4 h-4 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <h3 className="text-sm font-bold text-white">WhatsApp VIP Desk</h3>
          <p className="text-xs text-slate-400">Rapid response in &lt; 2 minutes for instant configuration.</p>
        </a>

        <div className="p-5 rounded-2xl bg-blue-950/30 border border-blue-800/60 text-left space-y-2">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white">Email Ticket Desk</h3>
          <p className="text-xs text-slate-400">support@playbeat.digital (Priority response).</p>
        </div>

        <div className="p-5 rounded-2xl bg-purple-950/30 border border-purple-800/60 text-left space-y-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white">24/7 Automated Vault</h3>
          <p className="text-xs text-slate-400">Keys and invoices saved directly in your customer portal.</p>
        </div>
      </div>

      {/* Grid: Support Form & FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Support Form (6 cols) */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-4 shadow-xl">
          <h2 className="text-base font-bold text-white">Submit a Priority Ticket</h2>
          {submitted ? (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Thank you! Your ticket has been logged with Priority SLA. Our engineers will reply to your email shortly.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. David Miller"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Order # (Optional)</label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={e => setOrderNumber(e.target.value)}
                  placeholder="ORD-..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="License Activation Help">License Activation Help</option>
                  <option value="IPTV M3U Setup Configuration">IPTV M3U Setup Configuration</option>
                  <option value="Projector Hardware & Courier Tracking">Projector Hardware & Courier Tracking</option>
                  <option value="Payment / Gateway Inquiry">Payment / Gateway Inquiry</option>
                  <option value="Other Question">Other Question</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Describe what you need assistance with..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Ticket</span>
              </button>
            </form>
          )}
        </div>

        {/* FAQ Accordion (6 cols) */}
        <div className="lg:col-span-6 space-y-3">
          <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-blue-400" />
            Frequently Asked Questions
          </h2>

          <div className="space-y-2">
            {faqs.map((faq, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#0b101e] border border-slate-800 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                    className="w-full flex items-center justify-between text-left text-xs font-bold text-white gap-2"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? 'rotate-180 text-blue-400' : ''}`} />
                  </button>
                  {isExpanded && (
                    <p className="text-xs text-slate-400 mt-2.5 pt-2.5 border-t border-slate-800/80 leading-relaxed">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
