import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { submitContactMessage } from '../lib/jobsService';
import { FIELD_LIMITS } from '../types';

export function ContactPage() {
  const { user, profile, signInWithGoogle } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (profile) {
      setName((prev) => prev || profile.displayName || '');
      setEmail((prev) => prev || profile.email || '');
    } else if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [profile, user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);

    if (name.trim().length < FIELD_LIMITS.NAME_MIN) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < FIELD_LIMITS.SUBJECT_MIN) {
      setError('Please enter a subject.');
      return;
    }
    if (message.trim().length < FIELD_LIMITS.MESSAGE_MIN) {
      setError('Please include a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        senderUid: user.uid,
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950">
          Contact Our Hiring Desk
        </h1>
        <p className="mt-3 text-base text-neutral-600 leading-relaxed">
          Have a question about an open position, interview accommodations, or general opportunities? Send a note directly to our team.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left: Studio Info & Image */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="h-64 sm:h-72 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100">
            <img
              src="/src/assets/images/contact_office_lobby_1797074578206.jpg"
              alt="Growth Point Media9054 reception lounge with travertine stone counter and warm oak paneling"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-neutral-500 mt-1 shrink-0" />
              <div>
                <p className="text-xs font-medium text-neutral-500">Direct Email</p>
                <a
                  href="mailto:hello@growthpointmedia.com"
                  className="text-sm font-medium text-neutral-900 hover:text-blue-700"
                >
                  hello@growthpointmedia.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 border-t border-neutral-100">
              <MapPin className="w-4 h-4 text-neutral-500 mt-1 shrink-0" />
              <div>
                <p className="text-xs font-medium text-neutral-500">Studio Address</p>
                <p className="text-sm text-neutral-800">
                  48 Redchurch Street, Shoreditch, London E2 7DP
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-neutral-950">
            Send a Message
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Messages go straight to our admin inbox and are answered within two business days.
          </p>

          {sent ? (
            <div className="mt-6 p-6 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-emerald-950">Message received</h3>
                  <p className="mt-1 text-sm text-emerald-900">
                    Thank you for reaching out. Our hiring desk will reply to {email} shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-4 px-3.5 py-2 text-xs font-medium text-emerald-900 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            </div>
          ) : !user ? (
            <div className="mt-6 space-y-4">
              <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700 leading-relaxed">
                Please sign in with Google to send a verified message directly through our portal, or email us at{' '}
                <a
                  href="mailto:hello@growthpointmedia.com"
                  className="text-blue-700 underline underline-offset-2"
                >
                  hello@growthpointmedia.com
                </a>
                .
              </div>
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
              >
                Sign In with Google to Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-neutral-700">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.NAME_MAX}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-neutral-700">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={FIELD_LIMITS.EMAIL_MAX}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-neutral-700">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.SUBJECT_MAX}
                  placeholder="Question about an open role or application"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-neutral-700">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  minLength={FIELD_LIMITS.MESSAGE_MIN}
                  maxLength={FIELD_LIMITS.MESSAGE_MAX}
                  placeholder="How can our hiring team help?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700 resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
