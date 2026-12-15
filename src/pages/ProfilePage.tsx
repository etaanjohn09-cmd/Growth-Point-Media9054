import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, LogOut, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchUserApplications,
  unsaveJobForUser,
  updateUserProfile,
  withdrawApplication,
} from '../lib/jobsService';
import { FIELD_LIMITS, type Application, type ApplicationStatus, type UserRole } from '../types';

const STATUS_DISPLAY: Record<ApplicationStatus, { label: string; className: string }> = {
  submitted: { label: 'Submitted', className: 'text-neutral-700' },
  reviewing: { label: 'Under Review', className: 'text-blue-700' },
  shortlisted: { label: 'Shortlisted', className: 'text-emerald-700' },
  archived: { label: 'Archived', className: 'text-neutral-500' },
};

export function ProfilePage({
  defaultTab = 'saved',
}: {
  defaultTab?: 'saved' | 'applications' | 'settings';
}) {
  const {
    user,
    authReady,
    isAdmin,
    profile,
    savedJobs,
    refreshProfile,
    refreshSavedJobs,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'saved' | 'applications' | 'settings'>(defaultTab);
  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [headline, setHeadline] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [role, setRole] = useState<UserRole>('seeker');
  const [location, setLocation] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [bio, setBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setHeadline(profile.headline || '');
      setOrganizationName(profile.organizationName || '');
      setRole(profile.role === 'employer' ? 'employer' : 'seeker');
      setLocation(profile.location || '');
      setPortfolioUrl(profile.portfolioUrl || '');
      setBio(profile.bio || '');
    } else if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (!authReady || !user) return;
    setAppsLoading(true);
    fetchUserApplications(user.uid)
      .then((list) => setApplications(list))
      .finally(() => setAppsLoading(false));
  }, [authReady, user]);

  async function handleRemoveSaved(jobId: string) {
    if (!user) return;
    await unsaveJobForUser(user.uid, jobId);
    await refreshSavedJobs();
  }

  async function handleWithdrawApp(applicationId: string) {
    await withdrawApplication(applicationId);
    setApplications((prev) => prev.filter((a) => a.id !== applicationId));
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setProfileError(null);
    setProfileSavedMsg(false);

    if (displayName.trim().length < 1) {
      setProfileError('Display name is required.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        email: user.email || profile?.email || '',
        headline: headline.trim(),
        organizationName: organizationName.trim(),
        location: location.trim(),
        portfolioUrl: portfolioUrl.trim(),
        bio: bio.trim(),
        role,
      });
      await refreshProfile();
      setProfileSavedMsg(true);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  if (!authReady) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-48 bg-white border border-neutral-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-neutral-950">
            Sign in to view your profile
          </h1>
          <p className="mt-2 text-sm text-neutral-600 max-w-md mx-auto">
            Access your saved roles, track your submitted applications, or manage job postings for your organization.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            {isAdmin
              ? 'Administrator Account'
              : profile?.role === 'employer'
                ? 'Organization & Hiring Account'
                : 'Job Seeker Profile'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-neutral-950">
            {profile?.displayName || user.displayName || 'User'}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {user.email}
            {profile?.organizationName ? ` · ${profile.organizationName}` : ''}
            {profile?.headline ? ` · ${profile.headline}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/post-job"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>My Job Postings</span>
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap"
            >
              Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={() => signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-1 p-1 bg-neutral-200/70 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('saved')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'saved'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          Saved Jobs ({savedJobs.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'applications'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          My Applications ({applications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          Profile Settings
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'saved' && (
          <div>
            {savedJobs.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center">
                <Bookmark className="w-7 h-7 text-neutral-400 mx-auto" />
                <h2 className="mt-3 font-display text-lg font-semibold text-neutral-900">
                  No saved jobs yet
                </h2>
                <p className="mt-1 text-sm text-neutral-600 max-w-md mx-auto">
                  Bookmark positions as you browse so you can compare compensation and requirements later.
                </p>
                <Link
                  to="/jobs"
                  className="mt-5 inline-block px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                >
                  Browse Open Roles
                </Link>
              </div>
            ) : (
              <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
                {savedJobs.map((item) => (
                  <div
                    key={item.jobId}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <Link
                        to={`/jobs/${item.jobId}`}
                        className="font-display text-lg font-semibold text-neutral-950 hover:text-blue-700 transition-colors"
                      >
                        {item.jobTitle}
                      </Link>
                      <p className="mt-1 text-sm text-neutral-600">
                        {item.company} <span aria-hidden="true">·</span> {item.location}{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono tabular-nums text-neutral-900">
                          {item.salaryRange}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Link
                        to={`/jobs/${item.jobId}`}
                        className="px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
                      >
                        View &amp; Apply
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveSaved(item.jobId)}
                        aria-label={`Remove ${item.jobTitle} from saved jobs`}
                        className="p-2 text-neutral-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'applications' && (
          <div>
            {appsLoading ? (
              <div className="h-40 bg-white border border-neutral-200 rounded-xl animate-pulse" />
            ) : applications.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center">
                <h2 className="font-display text-lg font-semibold text-neutral-900">
                  You have not applied to any roles yet
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Once you submit an application, you can follow review updates right here.
                </p>
                <Link
                  to="/jobs"
                  className="mt-5 inline-block px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                >
                  Explore Open Roles
                </Link>
              </div>
            ) : (
              <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
                {applications.map((app) => {
                  const statusMeta = STATUS_DISPLAY[app.status] || STATUS_DISPLAY.submitted;
                  const dateLabel = app.createdAt
                    ? app.createdAt.toDate().toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'Submitted';

                  return (
                    <div key={app.id} className="p-5 sm:p-6 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <Link
                            to={`/jobs/${app.jobId}`}
                            className="font-display text-lg font-semibold text-neutral-950 hover:text-blue-700"
                          >
                            {app.jobTitle}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                            <span>{app.company}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">Applied {dateLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold ${statusMeta.className}`}>
                              Status: {statusMeta.label}
                            </span>
                          </div>
                        </div>

                        {app.status === 'submitted' && (
                          <button
                            type="button"
                            onClick={() => handleWithdrawApp(app.id)}
                            className="self-start sm:self-auto px-3 py-1.5 text-xs font-medium text-neutral-600 border border-neutral-200 rounded-lg hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>

                      <p className="text-sm text-neutral-600 line-clamp-2">{app.coverNote}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 max-w-2xl">
            <h2 className="font-display text-xl font-semibold text-neutral-950">
              Account &amp; Organization Details
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Your details pre-fill job applications and your default organization name when posting roles.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
              {profileError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {profileError}
                </div>
              )}

              {profileSavedMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Profile updated successfully.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-medium text-neutral-700">
                    Full Name *
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.NAME_MAX}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label htmlFor="prof-role" className="block text-xs font-medium text-neutral-700">
                    Primary Account Focus
                  </label>
                  <select
                    id="prof-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-blue-700"
                  >
                    <option value="seeker">Job Seeker</option>
                    <option value="employer">Organization / Employer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-org" className="block text-xs font-medium text-neutral-700">
                    Organization / Company Name
                  </label>
                  <input
                    id="prof-org"
                    type="text"
                    maxLength={FIELD_LIMITS.ORG_NAME_MAX}
                    placeholder="e.g., Northlight Labs"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label htmlFor="prof-headline" className="block text-xs font-medium text-neutral-700">
                    Headline / Role
                  </label>
                  <input
                    id="prof-headline"
                    type="text"
                    maxLength={FIELD_LIMITS.HEADLINE_MAX}
                    placeholder="e.g., Senior Engineer or Head of Talent"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-location" className="block text-xs font-medium text-neutral-700">
                    Location
                  </label>
                  <input
                    id="prof-location"
                    type="text"
                    maxLength={FIELD_LIMITS.LOCATION_MAX}
                    placeholder="City, Country"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label htmlFor="prof-portfolio" className="block text-xs font-medium text-neutral-700">
                    Website, Portfolio, or LinkedIn URL
                  </label>
                  <input
                    id="prof-portfolio"
                    type="url"
                    maxLength={FIELD_LIMITS.PORTFOLIO_MAX}
                    placeholder="https://"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-bio" className="block text-xs font-medium text-neutral-700">
                  Short Bio / Organization Overview
                </label>
                <textarea
                  id="prof-bio"
                  rows={4}
                  maxLength={FIELD_LIMITS.BIO_MAX}
                  placeholder="Brief overview of your work or hiring organization..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700 resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
