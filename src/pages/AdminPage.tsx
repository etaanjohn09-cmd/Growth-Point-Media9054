import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { JobFormModal } from '../components/JobFormModal';
import { useAuth } from '../context/AuthContext';
import {
  createJob,
  deleteContactMessageAdmin,
  deleteJob,
  fetchAllApplicationsAdmin,
  fetchAllContactMessagesAdmin,
  fetchAllJobsAdmin,
  fetchAllUsersAdmin,
  markMessageReadAdmin,
  seedStarterJobsAdmin,
  toggleJobStatus,
  updateApplicationStatus,
  updateJob,
} from '../lib/jobsService';
import type {
  Application,
  ApplicationStatus,
  ContactMessage,
  Job,
  JobFormData,
  UserProfile,
} from '../types';

export function AdminPage() {
  const { user, authReady, isAdmin, signInWithGoogle } = useAuth();

  const [activeTab, setActiveTab] = useState<'jobs' | 'applications' | 'users' | 'messages'>('jobs');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [confirmDeleteJobId, setConfirmDeleteJobId] = useState<string | null>(null);

  const [appStatusFilter, setAppStatusFilter] = useState<'all' | ApplicationStatus>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [allJobs, allApps, allUsers, allMsgs] = await Promise.all([
        fetchAllJobsAdmin(),
        fetchAllApplicationsAdmin(),
        fetchAllUsersAdmin(),
        fetchAllContactMessagesAdmin(),
      ]);
      setJobs(allJobs);
      setApplications(allApps);
      setUsers(allUsers);
      setMessages(allMsgs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      loadAdminData();
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, user, isAdmin, loadAdminData]);

  async function handleSaveJob(data: JobFormData, target: Job | null) {
    if (!user) return;
    if (target) {
      await updateJob(target.id, data, true, target.featured);
    } else {
      await createJob(data, user.uid, true);
    }
    await loadAdminData();
  }

  async function handleToggleJobStatus(job: Job) {
    const next = job.status === 'open' ? 'closed' : 'open';
    await toggleJobStatus(job.id, next);
    setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status: next } : j)));
  }

  async function handleDeleteJob(jobId: string) {
    await deleteJob(jobId);
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    setConfirmDeleteJobId(null);
  }

  async function handleSeedStarterJobs() {
    if (!user || jobs.length > 0) return;
    setSeeding(true);
    try {
      await seedStarterJobsAdmin(user.uid);
      await loadAdminData();
    } finally {
      setSeeding(false);
    }
  }

  async function handleApplicationStatusChange(appId: string, nextStatus: ApplicationStatus) {
    await updateApplicationStatus(appId, nextStatus);
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: nextStatus } : a))
    );
  }

  async function handleToggleMessageStatus(msg: ContactMessage) {
    const next = msg.status === 'new' ? 'read' : 'new';
    await markMessageReadAdmin(msg.id, next);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: next } : m)));
  }

  async function handleDeleteMessage(msgId: string) {
    await deleteContactMessageAdmin(msgId);
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
  }

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return jobs.filter((job) => {
      if (jobStatusFilter !== 'all' && job.status !== jobStatusFilter) return false;
      if (q) {
        const hay = `${job.title} ${job.department} ${job.location} ${job.company}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, jobSearch, jobStatusFilter]);

  const filteredApps = useMemo(() => {
    return applications.filter((a) => appStatusFilter === 'all' || a.status === appStatusFilter);
  }, [applications, appStatusFilter]);

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-64 bg-white border border-neutral-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-neutral-950">
            Admin Console Sign-In Required
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Sign in with your authorized administrator Google account to moderate platform listings, applications, and messages.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-neutral-950">
            Admin Access Restricted
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Signed in as <span className="font-medium text-neutral-900">{user.email}</span>. Platform moderation is restricted to the site administrator—use{' '}
            <Link to="/post-job" className="text-blue-700 underline underline-offset-2">
              Post a Job
            </Link>{' '}
            to manage your own organization&apos;s roles.
          </p>
          <Link
            to="/post-job"
            className="mt-6 inline-block px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
          >
            Go to Post &amp; Manage Jobs
          </Link>
        </div>
      </div>
    );
  }

  const openJobsCount = jobs.filter((j) => j.status === 'open').length;
  const closedJobsCount = jobs.filter((j) => j.status === 'closed').length;
  const unreadMsgsCount = messages.filter((m) => m.status === 'new').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <p className="text-xs font-medium text-blue-700">Platform Moderation &amp; Administration</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-neutral-950">
            Admin Console
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {jobs.length === 0 && !loading && (
            <button
              type="button"
              onClick={handleSeedStarterJobs}
              disabled={seeding}
              className="px-4 py-2.5 text-sm font-medium text-neutral-800 bg-neutral-100 border border-neutral-200 rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap cursor-pointer"
            >
              {seeding ? 'Publishing...' : 'Load 6 Starter Roles'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingJob(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Post New Job</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs font-medium text-neutral-500">Open Roles</p>
          <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
            {openJobsCount}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs font-medium text-neutral-500">Closed Roles</p>
          <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
            {closedJobsCount}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs font-medium text-neutral-500">All Applications</p>
          <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
            {applications.length}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs font-medium text-neutral-500">Unread Inquiries</p>
          <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
            {unreadMsgsCount}
          </p>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="mt-8 flex items-center gap-1 p-1 bg-neutral-200/70 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('jobs')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'jobs'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          All Jobs ({jobs.length})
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
          Applications ({applications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'users'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          Users ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('messages')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'messages'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          Messages ({messages.length})
        </button>
      </div>

      {/* Jobs Tab */}
      {activeTab === 'jobs' && (
        <div className="mt-6 space-y-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Filter jobs by title, company, or department..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
            <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg self-start">
              {(['all', 'open', 'closed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setJobStatusFilter(status)}
                  className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    jobStatusFilter === status
                      ? 'bg-white text-neutral-950 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-48 bg-white border border-neutral-200 rounded-xl animate-pulse" />
          ) : filteredJobs.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center">
              <p className="text-sm text-neutral-600">
                No jobs found. Click &ldquo;Post New Job&rdquo; or load starter roles above to get started.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs font-medium text-neutral-500">
                    <th className="py-3.5 px-5">Role &amp; Organization</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Compensation</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="font-medium text-neutral-950 hover:text-blue-700"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-neutral-500">
                          {job.company} · {job.workModel} · {job.employmentType}
                          {job.featured ? ' · Featured' : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700">{job.department}</td>
                      <td className="py-3.5 px-4 text-neutral-700">{job.location}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-neutral-900 tabular-nums">
                        {job.salaryRange}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleJobStatus(job)}
                          className={`text-xs font-semibold cursor-pointer hover:underline ${
                            job.status === 'open' ? 'text-emerald-700' : 'text-neutral-500'
                          }`}
                        >
                          {job.status === 'open' ? 'Open' : 'Closed'}
                        </button>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingJob(job);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit ${job.title}`}
                            className="p-2 text-neutral-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {confirmDeleteJobId === job.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteJob(job.id)}
                                className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteJobId(null)}
                                className="px-2 py-1 text-xs text-neutral-600 hover:text-neutral-900 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteJobId(job.id)}
                              aria-label={`Delete ${job.title}`}
                              className="p-2 text-neutral-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-1 p-1 bg-white border border-neutral-200 rounded-lg w-fit">
            {(['all', 'submitted', 'reviewing', 'shortlisted', 'archived'] as const).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setAppStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    appStatusFilter === status
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>

          {filteredApps.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-600">
              No candidate applications in this view yet.
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
              {filteredApps.map((app) => (
                <div key={app.id} className="p-6 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-neutral-950">
                        {app.applicantName}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {app.applicantEmail} <span aria-hidden="true">·</span> Applied for{' '}
                        <Link
                          to={`/jobs/${app.jobId}`}
                          className="text-neutral-900 font-medium hover:text-blue-700"
                        >
                          {app.jobTitle} ({app.company})
                        </Link>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {app.portfolioUrl && (
                        <a
                          href={app.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50"
                        >
                          <span>Portfolio</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <select
                        aria-label={`Update status for ${app.applicantName}`}
                        value={app.status}
                        onChange={(e) =>
                          handleApplicationStatusChange(
                            app.id,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className="px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-lg bg-white text-neutral-900 focus:outline-none focus:border-blue-700"
                      >
                        <option value="submitted">Submitted</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
                    {app.coverNote}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="mt-6">
          {users.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-600">
              No registered users yet.
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs font-medium text-neutral-500">
                    <th className="py-3.5 px-5">Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Account Type</th>
                    <th className="py-3.5 px-4">Headline / Organization</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-5 text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {users.map((u) => {
                    const joined = u.createdAt
                      ? u.createdAt.toDate().toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : '—';
                    return (
                      <tr key={u.uid} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="py-3.5 px-5 font-medium text-neutral-950">
                          {u.displayName}
                        </td>
                        <td className="py-3.5 px-4 text-neutral-700">{u.email}</td>
                        <td className="py-3.5 px-4 text-neutral-700">
                          {u.role === 'employer' ? 'Organization / Poster' : 'Job Seeker'}
                        </td>
                        <td className="py-3.5 px-4 text-neutral-600">
                          {u.organizationName || u.headline || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-neutral-600">{u.location || '—'}</td>
                        <td className="py-3.5 px-5 text-right font-mono text-xs text-neutral-500 tabular-nums">
                          {joined}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div className="mt-6">
          {messages.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-600">
              No contact inquiries yet.
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
              {messages.map((msg) => (
                <div key={msg.id} className="p-6 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-neutral-950">
                        {msg.subject}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        From {msg.name} ({msg.email}) <span aria-hidden="true">·</span>{' '}
                        <span
                          className={
                            msg.status === 'new'
                              ? 'font-semibold text-blue-700'
                              : 'text-neutral-500'
                          }
                        >
                          {msg.status === 'new' ? 'Unread' : 'Read'}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMessageStatus(msg)}
                        className="px-3 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
                      >
                        {msg.status === 'new' ? 'Mark as Read' : 'Mark Unread'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        aria-label={`Delete message ${msg.subject}`}
                        className="p-2 text-neutral-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <JobFormModal
        open={modalOpen}
        editingJob={editingJob}
        defaultCompany="Growth Point Media9054"
        isAdmin={true}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveJob}
      />
    </div>
  );
}
