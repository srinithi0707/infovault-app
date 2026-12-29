import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, Mail, Phone } from 'lucide-react';
import { isSafeExternalUrl } from '../lib/format';
import type { WebsiteSettings } from '../types/infovault';

interface ContactSectionProps {
  settings: WebsiteSettings | null;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [companyFax, setCompanyFax] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const supportEmail = settings?.support_email?.trim() || '';
  const supportPhone = settings?.support_phone?.trim() || '';

  const socialLinks = [
    { label: 'Instagram', url: settings?.social_instagram },
    { label: 'YouTube', url: settings?.social_youtube },
    { label: 'Facebook', url: settings?.social_facebook },
    { label: 'X (Twitter)', url: settings?.social_x },
    { label: 'LinkedIn', url: settings?.social_linkedin },
  ].filter((item) => isSafeExternalUrl(item.url));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          company_fax: companyFax,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || 'Could not send your message. Please try again.');
      }

      setSuccess(payload.message || 'Your message has been sent successfully.');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Information */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#FF6500] mb-2">Contact Us</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080808] [text-wrap:balance]">
              Get in Touch with InfoVault
            </h2>
            <p className="mt-4 text-base text-neutral-600 leading-relaxed">
              Have a question about the application, local listings, business profiles, or
              technical support? Send a message directly to the InfoVault team.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#F7F7F8] border border-neutral-200 flex items-center justify-center shrink-0 text-[#FF6500]">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Official Support Email</div>
                  {supportEmail ? (
                    <a
                      href={`mailto:${supportEmail}`}
                      className="text-sm font-semibold text-[#080808] hover:text-[#FF6500] transition-colors"
                    >
                      {supportEmail}
                    </a>
                  ) : (
                    <span className="text-sm text-neutral-500">
                      Not configured yet (update in Admin Settings)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-[#F7F7F8] border border-neutral-200 flex items-center justify-center shrink-0 text-[#FF6500]">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Support Phone</div>
                  {supportPhone ? (
                    <a
                      href={`tel:${supportPhone}`}
                      className="text-sm font-semibold text-[#080808] hover:text-[#FF6500] transition-colors"
                    >
                      {supportPhone}
                    </a>
                  ) : (
                    <span className="text-sm text-neutral-500">
                      Not configured yet (update in Admin Settings)
                    </span>
                  )}
                </div>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-8 pt-6 border-t border-neutral-200">
                <div className="text-xs font-semibold text-neutral-500 mb-3">
                  Official Social Channels
                </div>
                <div className="flex flex-wrap gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#080808] bg-[#F7F7F8] hover:bg-[#080808] hover:text-white border border-neutral-200 rounded-lg transition-colors"
                    >
                      <span>{social.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-[#F7F7F8] rounded-2xl border border-neutral-200 p-6 sm:p-8 space-y-5"
              noValidate
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-fax">Company Fax</label>
                <input
                  id="contact-fax"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyFax}
                  onChange={(e) => setCompanyFax(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[#080808] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white text-[#080808] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[#080808] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white text-[#080808] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-medium text-[#080808] mb-1.5"
                  >
                    Phone Number <span className="text-neutral-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 000 0000"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white text-[#080808] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-medium text-[#080808] mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={140}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="How can we help?"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white text-[#080808] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[#080808] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white text-[#080808] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500] resize-y"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-start gap-2 p-3 rounded-lg bg-[#080808] text-white text-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#FF6500] shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center px-7 py-3 text-sm font-semibold text-white bg-[#FF6500] hover:bg-[#E05800] disabled:bg-neutral-400 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] focus-visible:ring-offset-2"
              >
                {submitting ? 'Sending Message…' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
