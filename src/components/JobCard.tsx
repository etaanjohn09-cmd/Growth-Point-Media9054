import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Job } from '../types';

function formatPostedDate(job: Job): string {
  if (!job.createdAt) return 'Recently posted';
  try {
    return job.createdAt.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recently posted';
  }
}

export function JobCard({ job }: { job: Job }) {
  const { user, savedJobIds, toggleSaveJob } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const isSaved = savedJobIds.has(job.id);

  async function handleSaveClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: `/jobs/${job.id}` } });
      return;
    }
    setSaving(true);
    try {
      await toggleSaveJob(job);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col justify-between hover:border-neutral-300 transition-colors">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-neutral-500">
            <span>{job.department}</span>
            <span aria-hidden="true">·</span>
            <span>{job.workModel}</span>
            <span aria-hidden="true">·</span>
            <span>{job.employmentType}</span>
          </div>

          <button
            type="button"
            onClick={handleSaveClick}
            disabled={saving}
            aria-label={isSaved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSaved
                ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <Link to={`/jobs/${job.id}`} className="block mt-3 group">
          <h3 className="font-display text-lg font-semibold text-neutral-950 group-hover:text-blue-700 transition-colors">
            {job.title}
          </h3>
          <p className="mt-1 text-sm text-neutral-600">
            {job.company} <span aria-hidden="true">·</span> {job.location}
          </p>
          <p className="mt-3 text-sm text-neutral-600 leading-relaxed line-clamp-2">
            {job.summary}
          </p>
        </Link>
      </div>

      <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs text-neutral-500">
          <span className="font-mono font-medium text-neutral-900 tabular-nums">
            {job.salaryRange}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatPostedDate(job)}</span>
        </div>

        <Link
          to={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
        >
          <span>View Role</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
