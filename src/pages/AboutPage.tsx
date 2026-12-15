import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm font-medium text-blue-700">About Growth Point Media9054</p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 text-balance">
            An open, direct hiring platform built for organizations and thoughtful candidates.
          </h1>
          <p className="mt-5 text-base text-neutral-600 leading-relaxed">
            Most career sites bury real opportunities under sponsored clutter, expired links, and opaque screening filters. Growth Point Media9054 gives organizations and independent teams a calm, structured place to publish open roles—and gives job seekers transparent details on every posting.
          </p>
          <p className="mt-4 text-base text-neutral-600 leading-relaxed">
            Whether you are looking for your next role or hiring for your own organization, every listing includes clear compensation bands, work arrangements, and direct application tracking.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              <span>Explore Open Positions</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/post-job"
              className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-neutral-800 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors"
            >
              Post a Role
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-72 sm:h-96 lg:h-full rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100">
            <img
              src="/src/assets/images/about_team_collaboration_1797074577827.jpg"
              alt="Growth Point Media9054 product designers and engineers collaborating over plans in a sunlit studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border border-neutral-200 rounded-xl p-8 sm:p-10">
        <h2 className="font-display text-2xl font-semibold text-neutral-950">
          Platform Principles
        </h2>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-neutral-200">
          <div>
            <h3 className="font-display text-lg font-semibold text-neutral-900">
              01. Published Compensation Bands
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Every posting states its salary or hourly range upfront so candidates and organizations align early without guesswork.
            </p>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-neutral-900">
              02. Open to Organizations &amp; Teams
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Any organization, studio, or hiring lead can publish openings, update role status, and review applicants directly in their own portal.
            </p>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-neutral-900">
              03. Live Status Transparency
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Candidates can bookmark roles, submit applications, and follow review updates directly inside their personal profile.
            </p>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-neutral-900">
              04. Private Applicant Data
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Candidate applications and personal links are strictly isolated to the hiring organization that posted the role and site moderators.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
