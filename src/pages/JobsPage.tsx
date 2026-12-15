import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Briefcase, Search, X } from 'lucide-react';
import { JobCard } from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import { fetchOpenJobs } from '../lib/jobsService';
import { DEPARTMENTS, WORK_MODELS, type Job } from '../types';

export function JobsPage() {
  const { isAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [workModelFilter, setWorkModelFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'alpha'>('newest');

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
        setError(err instanceof Error ? err.message : 'Unable to fetch open jobs.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = jobs.filter((job) => {
      if (departmentFilter !== 'All' && job.department !== departmentFilter) return false;
      if (workModelFilter !== 'All' && job.workModel !== workModelFilter) return false;
      if (q) {
        const haystack = `${job.title} ${job.company} ${job.location} ${job.summary} ${job.department}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortOrder === 'alpha') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [jobs, searchQuery, departmentFilter, workModelFilter, sortOrder]);

  const hasFilters =
    searchQuery.trim() !== '' || departmentFilter !== 'All' || workModelFilter !== 'All';

  function resetFilters() {
    setSearchQuery('');
    setDepartmentFilter('All');
    setWorkModelFilter('All');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-neutral-200 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950">
            Open Positions
          </h1>
          <p className="mt-2 text-sm sm:text-base text-neutral-600">
            Browse all active roles posted by our team. Click any role to inspect full requirements and apply directly.
          </p>
        </div>
        <div className="text-sm text-neutral-600 font-mono tabular-nums whitespace-nowrap shrink-0">
          {loading ? 'Loading roles...' : `${filteredJobs.length} of ${jobs.length} roles`}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-8 bg-white border border-neutral-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by job title, location, or keyword..."
              aria-label="Search open jobs"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-blue-700 focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sort-select" className="text-xs font-medium text-neutral-500 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'alpha')}
              className="px-3 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-900 focus:outline-none focus:border-blue-700"
            >
              <option value="newest">Newest first</option>
              <option value="alpha">Title (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-neutral-100">
          {/* Department Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by department">
            {['All', ...DEPARTMENTS].map((dept) => {
              const active = departmentFilter === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDepartmentFilter(dept)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          {/* Work Model Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg self-start md:self-auto" role="group" aria-label="Filter by work model">
            {['All', ...WORK_MODELS].map((model) => {
              const active = workModelFilter === model;
              return (
                <button
                  key={model}
                  type="button"
                  onClick={() => setWorkModelFilter(model)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-neutral-950 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  {model}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Area */}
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

      {!loading && !error && filteredJobs.length === 0 && (
        <div className="mt-8 bg-white border border-neutral-200 rounded-xl p-12 text-center">
          <Briefcase className="w-8 h-8 text-neutral-400 mx-auto" />
          <h2 className="mt-3 font-display text-lg font-semibold text-neutral-900">
            {hasFilters ? 'No roles match your current filters' : 'No open roles available yet'}
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600 max-w-md mx-auto">
            {hasFilters
              ? 'Try clearing your search keyword or selecting another department.'
              : 'New opportunities are posted directly by our admin team.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-neutral-800 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Clear Filters</span>
              </button>
            )}
            {isAdmin && !hasFilters && (
              <Link
                to="/admin"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Publish Roles in Admin Console
              </Link>
            )}
          </div>
        </div>
      )}

      {!loading && !error && filteredJobs.length > 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
