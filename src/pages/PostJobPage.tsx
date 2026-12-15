import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Edit3, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { JobFormModal } from '../components/JobFormModal';
import { useAuth } from '../context/AuthContext';
import {
  createJob,
  deleteJob,
  fetchApplicationsForJobOwner,
  fetchJobsByCreator,
  toggleJobStatus,
  updateApplicationStatus,
  updateJob,
} from '../lib/jobsService';
import type { Application, ApplicationStatus, Job, JobFormData } from '../types';

export function PostJobPage() {
  const { user, authReady, isAdmin, profile, signInWithGoogle } = useAuth();

  const [activeTab, setActiveTab] = useState<'postings' | 'applicants'>('postings');
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [incomingApps, setIncomingApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadEmployerData = useCallback(async (uid: string) => {
    setLoading(true);
    try {
      const [jobsList, appsList] = await Promise.all([
        fetchJobsByCreator(uid),
        fetchApplicationsForJobOwner(uid),
      ]);
      setMyJobs(jobsList);
      setIncomingApps(appsList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      loadEmployerData(user.uid);
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, user, loadEmployerData]);

  async function handleSaveJob(data: JobFormData, target: Job | null) {
    if (!user) return;
    if (target) {
      await updateJob(target.id, data, isAdmin, target.featured);
    } else {
      await createJob(data, user.uid, isAdmin);
    }
    await loadEmployerData(user.uid);
  }

  async function handleToggleStatus(job: Job) {
    const next = job.status === 'open' ? 'closed' : 'open';
    await toggleJobStatus(job.id, next);
    setMyJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status: next } : j)));
  }

  async function handleDelete(jobId: string) {
    await deleteJob(jobId);
    setMyJobs((prev) => prev.filter((j) => j.id !== jobId));
    setConfirmDeleteId(null);
  }

  async function handleStatusChange(appId: string, nextStatus: ApplicationStatus) {
    await updateApplicationStatus(appId, nextStatus);
    setIncomingApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: nextStatus } : a))
    );
  }

  if (!authReady) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-56 bg-white border border-neutral-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="bg-white border border-neutral-200 rounded-xl p-8 sm:p-12">
          <p className="text-sm font-medium text-blue-700">For Organizations &amp; Hiring Teams</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 text-balance">
            Publish a role on Growth Point Media9054.
          </h1>
          <p className="mt-4 text-base text-neutral-600 leading-relaxed max-w-2xl">
            Any organization, startup, studio, or independent team can post open positions directly to our job board, manage live status, and review incoming candidate applications in one place.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-neutral-200">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-950">
                01. Instant Publishing
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                Add your organization name, role scope, and transparent salary range—live immediately on the Jobs board.
              </p>
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-950">
                02. Full Listing Control
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                Edit details anytime, pause applications by toggling Closed, or remove filled positions.
              </p>
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-950">
                03. Private Applicant Inbox
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                Only you and site moderators see applicants for the roles you publish—keeping candidate details private.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-200 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="px-5 py-3 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
            >
              Sign In with Google to Post a Job
            </button>
            <Link
              to="/jobs"
              className="px-5 py-3 text-sm font-medium text-neutral-800 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors"
            >
              Browse Existing Roles
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const openCount = myJobs.filter((j) => j.status === 'open').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <p className="text-xs font-medium text-blue-700">
            {profile?.organizationName || 'Organization & Employer Portal'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-neutral-950">
            Post &amp; Manage Jobs
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Create open roles for your organization, edit existing listings, and review candidates who apply.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingJob(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Post a New Job</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs font-medium text-neutral-500">Your Total Postings</p>
          <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
            {myJobs.length}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs font-medium text-neutral-500">Currently Open</p>
          <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
            {openCount}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <p className="text-xs font-medium text-neutral-500">Applicants Received</p>
          <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
            {incomingApps.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-1 p-1 bg-neutral-200/70 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('postings')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'postings'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          My Job Postings ({myJobs.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('applicants')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'applicants'
              ? 'bg-white text-neutral-950 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-950'
          }`}
        >
          Applicants ({incomingApps.length})
        </button>
      </div>

      {/* My Job Postings */}
      {activeTab === 'postings' && (
        <div className="mt-6">
          {loading ? (
            <div className="h-48 bg-white border border-neutral-200 rounded-xl animate-pulse" />
          ) : myJobs.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
              <Briefcase className="w-8 h-8 text-neutral-400 mx-auto" />
              <h2 className="mt-3 font-display text-lg font-semibold text-neutral-900">
                You haven&apos;t posted any roles yet
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600 max-w-md mx-auto">
                Publish your first opening to start receiving direct applications from candidates on Growth Point Media9054.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingJob(null);
                  setModalOpen(true);
                }}
                className="mt-5 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
              {myJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                      <span>{job.company}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.workModel}</span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(job)}
                        className={`font-semibold cursor-pointer hover:underline ${
                          job.status === 'open' ? 'text-emerald-700' : 'text-neutral-500'
                        }`}
                      >
                        {job.status === 'open' ? 'Status: Open' : 'Status: Closed'}
                      </button>
                    </div>
                    <Link
                      to={`/jobs/${job.id}`}
                      className="mt-1.5 block font-display text-lg font-semibold text-neutral-950 hover:text-blue-700"
                    >
                      {job.title}
                    </Link>
                    <p className="mt-1 text-xs text-neutral-600 font-mono tabular-nums">
                      {job.location} · {job.salaryRange}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingJob(job);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${job.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === job.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(job.id)}
                          className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs text-neutral-600 hover:text-neutral-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(job.id)}
                        aria-label={`Delete ${job.title}`}
                        className="p-2 text-neutral-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Applicants Tab */}
      {activeTab === 'applicants' && (
        <div className="mt-6">
          {incomingApps.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-600">
              No candidates have applied to your posted roles yet.
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
              {incomingApps.map((app) => (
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
                          {app.jobTitle}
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
                          handleStatusChange(app.id, e.target.value as ApplicationStatus)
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

      <JobFormModal
        open={modalOpen}
        editingJob={editingJob}
        defaultCompany={profile?.organizationName || ''}
        isAdmin={isAdmin}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveJob}
      />
    </div>
  );
}
