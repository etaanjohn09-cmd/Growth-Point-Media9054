import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchJobById,
  fetchUserApplications,
  submitApplication,
} from '../lib/jobsService';
import { FIELD_LIMITS, type Job } from '../types';

export function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { user, profile, savedJobIds, toggleSaveJob, signInWithGoogle } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingBookmark, setSavingBookmark] = useState(false);

  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    if (!jobId) return;
    let active = true;
    setLoading(true);
    fetchJobById(jobId)
      .then((found) => {
        if (!active) return;
        setJob(found);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load job details.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [jobId]);

  useEffect(() => {
    if (!job) return;
    const roleTitle = `${job.title} at ${job.company} — Growth Point Media9054`;
    document.title = roleTitle;

    const descMeta = document.head.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', job.summary);

    const scriptId = 'job-posting-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const employmentMap: Record<string, string> = {
      'Full-time': 'FULL_TIME',
      'Part-time': 'PART_TIME',
      Contract: 'CONTRACTOR',
      Internship: 'INTERN',
    };

    const jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org/',
      '@type': 'JobPosting',
      title: job.title,
      description: job.description,
      employmentType: employmentMap[job.employmentType] || 'OTHER',
      hiringOrganization: {
        '@type': 'Organization',
        name: job.company,
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: job.location,
        },
      },
      ...(job.workModel === 'Remote' ? { jobLocationType: 'TELECOMMUTE' } : {}),
      ...(job.createdAt
        ? { datePosted: job.createdAt.toDate().toISOString().split('T')[0] }
        : {}),
    };
    script.textContent = JSON.stringify(jsonLd);

    return () => {
      script?.remove();
    };
  }, [job]);

  useEffect(() => {
    if (profile) {
      setApplicantName((prev) => prev || profile.displayName || '');
      setApplicantEmail((prev) => prev || profile.email || '');
      setPortfolioUrl((prev) => prev || profile.portfolioUrl || '');
    } else if (user) {
      setApplicantName((prev) => prev || user.displayName || '');
      setApplicantEmail((prev) => prev || user.email || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (!user || !jobId) {
      setAlreadyApplied(false);
      return;
    }
    fetchUserApplications(user.uid)
      .then((apps) => {
        if (apps.some((a) => a.jobId === jobId)) {
          setAlreadyApplied(true);
        }
      })
      .catch(() => {});
  }, [user, jobId]);

  async function handleSaveToggle() {
    if (!job) return;
    if (!user) {
      navigate('/login', { state: { from: `/jobs/${job.id}` } });
      return;
    }
    setSavingBookmark(true);
    try {
      await toggleSaveJob(job);
    } finally {
      setSavingBookmark(false);
    }
  }

  async function handleSubmitApplication(e: React.FormEvent) {
    e.preventDefault();
    if (!job || !user) return;
    setSubmitError(null);

    const nameTrimmed = applicantName.trim();
    const emailTrimmed = applicantEmail.trim();
    const noteTrimmed = coverNote.trim();

    if (nameTrimmed.length < FIELD_LIMITS.NAME_MIN) {
      setSubmitError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!emailTrimmed.includes('@') || emailTrimmed.length < FIELD_LIMITS.EMAIL_MIN) {
      setSubmitError('Please provide a valid email address.');
      return;
    }
    if (noteTrimmed.length < FIELD_LIMITS.COVER_NOTE_MIN) {
      setSubmitError('Please write a short cover note (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitApplication({
        job,
        applicantUid: user.uid,
        applicantName: nameTrimmed,
        applicantEmail: emailTrimmed,
        portfolioUrl: portfolioUrl.trim(),
        coverNote: noteTrimmed,
      });
      setSubmitted(true);
      setAlreadyApplied(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit application right now.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-6 w-40 bg-neutral-200 rounded animate-pulse" />
        <div className="h-64 bg-white border border-neutral-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-neutral-950">
            Role not found
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            {error || 'This job listing may have been closed or removed.'}
          </p>
          <Link
            to="/jobs"
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Open Roles</span>
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = savedJobIds.has(job.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-neutral-500">
        <Link to="/jobs" className="hover:text-neutral-900 transition-colors">
          Jobs
        </Link>
        <span aria-hidden="true">/</span>
        <span>{job.department}</span>
        <span aria-hidden="true">/</span>
        <span className="text-neutral-900 truncate max-w-xs">{job.title}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Role Details */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-neutral-500">
                <span>{job.department}</span>
                <span aria-hidden="true">·</span>
                <span>{job.workModel}</span>
                <span aria-hidden="true">·</span>
                <span>{job.employmentType}</span>
                {job.status === 'closed' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-700 font-semibold">Closed</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveToggle}
                disabled={savingBookmark}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSaved
                    ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save Role'}</span>
              </button>
            </div>

            <h1 className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 text-balance">
              {job.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-neutral-600">
              {job.company} <span aria-hidden="true">·</span> {job.location}
            </p>

            <div className="mt-6 pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-6">
              <div>
                <p className="text-xs text-neutral-500">Compensation</p>
                <p className="mt-0.5 font-mono text-base font-medium text-neutral-950 tabular-nums">
                  {job.salaryRange}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Arrangement</p>
                <p className="mt-0.5 text-sm font-medium text-neutral-900">
                  {job.workModel} ({job.employmentType})
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <section className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-neutral-950">
                About the Role
              </h2>
              <p className="mt-3 text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            <div className="pt-6 border-t border-neutral-200">
              <h2 className="font-display text-xl font-semibold text-neutral-950">
                What We Are Looking For
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm sm:text-base text-neutral-700 list-disc pl-5">
                {job.requirements.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {job.benefits.length > 0 && (
              <div className="pt-6 border-t border-neutral-200">
                <h2 className="font-display text-xl font-semibold text-neutral-950">
                  Benefits &amp; Support
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm sm:text-base text-neutral-700 list-disc pl-5">
                  {job.benefits.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* Right: Application Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-neutral-950">
              Apply for this Role
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              Your application goes directly to {job.company}&apos;s hiring team.
            </p>

            {job.status === 'closed' ? (
              <div className="mt-6 p-4 bg-neutral-100 rounded-lg text-sm text-neutral-700">
                This position is currently closed and no longer accepting new applications.
              </div>
            ) : submitted || alreadyApplied ? (
              <div className="mt-6 p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-emerald-950">
                      Application submitted
                    </h3>
                    <p className="mt-1 text-sm text-emerald-900 leading-relaxed">
                      We have received your application for {job.title}. You can track review updates directly inside your profile.
                    </p>
                    <Link
                      to="/profile"
                      className="mt-4 inline-flex items-center px-3.5 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors"
                    >
                      View My Applications
                    </Link>
                  </div>
                </div>
              </div>
            ) : !user ? (
              <div className="mt-6 space-y-4">
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-700 leading-relaxed">
                  Sign in with your Google account to verify your email, auto-fill your details, and track your application status.
                </div>
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  Continue with Google to Apply
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="mt-6 space-y-4">
                {submitError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                    {submitError}
                  </div>
                )}

                <div>
                  <label htmlFor="app-name" className="block text-xs font-medium text-neutral-700">
                    Full Name *
                  </label>
                  <input
                    id="app-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.NAME_MAX}
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label htmlFor="app-email" className="block text-xs font-medium text-neutral-700">
                    Email Address *
                  </label>
                  <input
                    id="app-email"
                    type="email"
                    required
                    maxLength={FIELD_LIMITS.EMAIL_MAX}
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label htmlFor="app-portfolio" className="block text-xs font-medium text-neutral-700">
                    Portfolio, GitHub, or LinkedIn URL
                  </label>
                  <input
                    id="app-portfolio"
                    type="url"
                    maxLength={FIELD_LIMITS.PORTFOLIO_MAX}
                    placeholder="https://"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label htmlFor="app-note" className="block text-xs font-medium text-neutral-700">
                    Why this role? (Cover Note) *
                  </label>
                  <textarea
                    id="app-note"
                    required
                    rows={5}
                    minLength={FIELD_LIMITS.COVER_NOTE_MIN}
                    maxLength={FIELD_LIMITS.COVER_NOTE_MAX}
                    placeholder="Share relevant projects, experience, and what draws you to this team..."
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700 resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
