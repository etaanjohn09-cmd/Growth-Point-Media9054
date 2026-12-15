import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  DEPARTMENTS,
  EMPLOYMENT_TYPES,
  FIELD_LIMITS,
  WORK_MODELS,
  type Department,
  type EmploymentType,
  type Job,
  type JobFormData,
  type WorkModel,
} from '../types';

interface JobFormModalProps {
  open: boolean;
  editingJob: Job | null;
  defaultCompany?: string;
  isAdmin: boolean;
  onClose: () => void;
  onSave: (data: JobFormData, editingJob: Job | null) => Promise<void>;
}

export function JobFormModal({
  open,
  editingJob,
  defaultCompany = '',
  isAdmin,
  onClose,
  onSave,
}: JobFormModalProps) {
  const [form, setForm] = useState<JobFormData>({
    title: '',
    company: defaultCompany,
    department: 'Engineering',
    location: '',
    workModel: 'Remote',
    employmentType: 'Full-time',
    salaryRange: '',
    summary: '',
    description: '',
    requirements: [''],
    benefits: [''],
    status: 'open',
    featured: false,
  });
  const [reqText, setReqText] = useState('');
  const [benText, setBenText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    if (editingJob) {
      setForm({
        title: editingJob.title,
        company: editingJob.company,
        department: editingJob.department,
        location: editingJob.location,
        workModel: editingJob.workModel,
        employmentType: editingJob.employmentType,
        salaryRange: editingJob.salaryRange,
        summary: editingJob.summary,
        description: editingJob.description,
        requirements: editingJob.requirements,
        benefits: editingJob.benefits,
        status: editingJob.status,
        featured: editingJob.featured,
      });
      setReqText(editingJob.requirements.join('\n'));
      setBenText(editingJob.benefits.join('\n'));
    } else {
      setForm({
        title: '',
        company: defaultCompany,
        department: 'Engineering',
        location: '',
        workModel: 'Remote',
        employmentType: 'Full-time',
        salaryRange: '',
        summary: '',
        description: '',
        requirements: [''],
        benefits: [''],
        status: 'open',
        featured: false,
      });
      setReqText('');
      setBenText('');
    }
  }, [open, editingJob, defaultCompany]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsedReqs = reqText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedBens = benText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (form.title.trim().length < FIELD_LIMITS.JOB_TITLE_MIN) {
      setFormError('Job title must be at least 3 characters.');
      return;
    }
    if (form.company.trim().length < FIELD_LIMITS.COMPANY_MIN) {
      setFormError('Organization / company name must be at least 2 characters.');
      return;
    }
    if (form.summary.trim().length < FIELD_LIMITS.SUMMARY_MIN) {
      setFormError('Short summary must be at least 10 characters.');
      return;
    }
    if (form.description.trim().length < FIELD_LIMITS.DESCRIPTION_MIN) {
      setFormError('Full description must be at least 20 characters.');
      return;
    }
    if (parsedReqs.length === 0) {
      setFormError('Please enter at least one requirement line.');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          ...form,
          requirements: parsedReqs,
          benefits: parsedBens,
        },
        editingJob
      );
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save job posting.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-950/50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
    >
      <div className="bg-white border border-neutral-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
          <h2 id="job-modal-title" className="font-display text-xl font-semibold text-neutral-950">
            {editingJob ? 'Edit Job Posting' : 'Post a New Job'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="job-title" className="block text-xs font-medium text-neutral-700">
                Job Title *
              </label>
              <input
                id="job-title"
                type="text"
                required
                minLength={FIELD_LIMITS.JOB_TITLE_MIN}
                maxLength={FIELD_LIMITS.JOB_TITLE_MAX}
                placeholder="e.g., Senior Product Designer"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label htmlFor="job-company" className="block text-xs font-medium text-neutral-700">
                Organization / Company *
              </label>
              <input
                id="job-company"
                type="text"
                required
                minLength={FIELD_LIMITS.COMPANY_MIN}
                maxLength={FIELD_LIMITS.COMPANY_MAX}
                placeholder="e.g., Acme Robotics"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="job-dept" className="block text-xs font-medium text-neutral-700">
                Department *
              </label>
              <select
                id="job-dept"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value as Department })}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-blue-700"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="job-workmodel" className="block text-xs font-medium text-neutral-700">
                Work Model *
              </label>
              <select
                id="job-workmodel"
                value={form.workModel}
                onChange={(e) => setForm({ ...form, workModel: e.target.value as WorkModel })}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-blue-700"
              >
                {WORK_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="job-emptype" className="block text-xs font-medium text-neutral-700">
                Type *
              </label>
              <select
                id="job-emptype"
                value={form.employmentType}
                onChange={(e) =>
                  setForm({ ...form, employmentType: e.target.value as EmploymentType })
                }
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:border-blue-700"
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="job-location" className="block text-xs font-medium text-neutral-700">
                Location *
              </label>
              <input
                id="job-location"
                type="text"
                required
                minLength={FIELD_LIMITS.LOCATION_MIN}
                maxLength={FIELD_LIMITS.LOCATION_MAX}
                placeholder="e.g., London, UK or Remote"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label htmlFor="job-salary" className="block text-xs font-medium text-neutral-700">
                Salary / Rate Range *
              </label>
              <input
                id="job-salary"
                type="text"
                required
                minLength={FIELD_LIMITS.SALARY_MIN}
                maxLength={FIELD_LIMITS.SALARY_MAX}
                placeholder="e.g., $140k – $170k"
                value={form.salaryRange}
                onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="job-summary" className="block text-xs font-medium text-neutral-700">
              Short Summary *
            </label>
            <input
              id="job-summary"
              type="text"
              required
              minLength={FIELD_LIMITS.SUMMARY_MIN}
              maxLength={FIELD_LIMITS.SUMMARY_MAX}
              placeholder="1–2 sentence overview displayed on the job card"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="job-desc" className="block text-xs font-medium text-neutral-700">
              Full Role Description *
            </label>
            <textarea
              id="job-desc"
              required
              rows={4}
              minLength={FIELD_LIMITS.DESCRIPTION_MIN}
              maxLength={FIELD_LIMITS.DESCRIPTION_MAX}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="job-reqs" className="block text-xs font-medium text-neutral-700">
                Requirements (one per line) *
              </label>
              <textarea
                id="job-reqs"
                required
                rows={4}
                placeholder="5+ years experience with React&#10;Strong communication skills"
                value={reqText}
                onChange={(e) => setReqText(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700 resize-y"
              />
            </div>
            <div>
              <label htmlFor="job-bens" className="block text-xs font-medium text-neutral-700">
                Benefits (one per line)
              </label>
              <textarea
                id="job-bens"
                rows={4}
                placeholder="Health & dental insurance&#10;Annual equipment budget"
                value={benText}
                onChange={(e) => setBenText(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700 resize-y"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-6">
              {isAdmin && (
                <label className="inline-flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="rounded border-neutral-300 text-blue-700 focus:ring-blue-700"
                  />
                  <span>Feature on Home page</span>
                </label>
              )}

              <select
                aria-label="Job status"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'open' | 'closed' })
                }
                className="px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-lg bg-white"
              >
                <option value="open">Status: Open</option>
                <option value="closed">Status: Closed</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : editingJob ? 'Save Changes' : 'Publish Job'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
