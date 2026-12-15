import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase } from 'lucide-react';
import { JobCard } from '../components/JobCard';
import { fetchOpenJobs } from '../lib/jobsService';
import type { Job } from '../types';

export function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchOpenJobs()
      .then((list) => {
        if (!active) return;
        setJobs(list);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load open roles.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredJobs = jobs.filter((j) => j.featured).slice(0, 4);
  const displayedJobs = featuredJobs.length > 0 ? featuredJobs : jobs.slice(0, 4);
  const uniqueOrganizations = new Set(jobs.map((j) => j.company.trim().toLowerCase())).size;
  const uniqueDepartments = new Set(jobs.map((j) => j.department)).size;
  const remoteCount = jobs.filter((j) => j.workModel === 'Remote').length;

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-700">
                Growth Point Media9054 Career Network
              </p>
              <h1 className="mt-3 font-display font-bold tracking-tight text-neutral-950 text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] text-balance">
                Connect thoughtful talent with organizations building real work.
              </h1>
              <p className="mt-5 text-base text-neutral-600 leading-relaxed max-w-xl">
                Browse transparent roles from independent studios, startups, and hiring teams—or publish your organization&apos;s open positions and review applicants directly in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Browse Open Roles</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/post-job"
                  className="inline-flex items-center px-5 py-3 text-sm font-medium text-neutral-800 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
                >
                  Post a Job
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100">
                <img
                  src="/src/assets/images/hero_workspace_studio_1797074578025.jpg"
                  alt="Growth Point Media9054 workspace with natural light and collaborative timber worktable"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width KPI Strip */}
          <div className="mt-14 pt-8 border-t border-neutral-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="text-xs font-medium text-neutral-500">Open Positions</p>
              <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
                {loading ? '—' : jobs.length}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500">Hiring Organizations</p>
              <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
                {loading ? '—' : uniqueOrganizations}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500">Active Departments</p>
              <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
                {loading ? '—' : uniqueDepartments}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500">Remote-First Roles</p>
              <p className="mt-1 font-mono text-2xl font-medium text-neutral-950 tabular-nums">
                {loading ? '—' : remoteCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured / Latest Open Roles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950">
              Latest Open Roles
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              Current openings published by organizations and teams on the platform.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            <span>View all {jobs.length} roles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-52 bg-white border border-neutral-200 rounded-xl p-6 animate-pulse"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="mt-8 bg-white border border-red-200 rounded-xl p-6 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && displayedJobs.length === 0 && (
          <div className="mt-8 bg-white border border-neutral-200 rounded-xl p-10 text-center">
            <Briefcase className="w-8 h-8 text-neutral-400 mx-auto" />
            <h3 className="mt-3 font-display text-lg font-semibold text-neutral-900">
              No open roles published yet
            </h3>
            <p className="mt-1 text-sm text-neutral-600 max-w-md mx-auto">
              Be the first organization or hiring team to publish an opening on Growth Point Media9054.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/post-job"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Post a Job
              </Link>
              <Link
                to="/contact"
                className="px-4 py-2 text-sm font-medium text-neutral-800 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && displayedJobs.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Process Section */}
      <section className="bg-white border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950 text-balance">
              Direct hiring for teams and candidates alike.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 leading-relaxed">
              Every listing includes upfront compensation bands, and any organization or hiring lead can publish openings and track applicants cleanly.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-neutral-200">
            <div>
              <h3 className="font-display text-lg font-semibold text-neutral-950">
                01. Open Publishing
              </h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                Organizations and teams sign in with Google to publish, edit, pause, or close roles anytime from their dedicated posting dashboard.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-neutral-950">
                02. Direct Applications
              </h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                Candidates submit their portfolio and cover note straight to the hiring organization—and track review progress live in their profile.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-neutral-950">
                03. Private Review Inbox
              </h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                Applicant details remain strictly isolated to the organization that posted the role and platform administrators.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
