import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { SeoHead } from './SeoHead';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, isAdmin, profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
      isActive
        ? 'text-blue-700 border-b-2 border-blue-700'
        : 'text-neutral-600 hover:text-neutral-950'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900">
      <SeoHead />
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-neutral-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          >
            Growth Point Media9054
          </Link>

          {/* Zone 2: 5 Single-Line Text Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/jobs" className={navLinkClass}>
              Jobs
            </NavLink>
            <NavLink to="/post-job" className={navLinkClass}>
              Post a Job
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: Action Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <PWAInstallButton className="hidden md:inline-flex" />
            <Link
              to={user ? '/profile' : '/login'}
              title={user ? profile?.displayName || user.displayName || 'My Profile' : 'Sign In'}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 truncate max-w-[170px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {user ? profile?.displayName || user.displayName || 'My Profile' : 'Sign In'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-1">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-neutral-800 rounded-lg hover:bg-neutral-100"
            >
              Home
            </NavLink>
            <NavLink
              to="/jobs"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-neutral-800 rounded-lg hover:bg-neutral-100"
            >
              Jobs
            </NavLink>
            <NavLink
              to="/post-job"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-neutral-800 rounded-lg hover:bg-neutral-100"
            >
              Post a Job
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-neutral-800 rounded-lg hover:bg-neutral-100"
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-neutral-800 rounded-lg hover:bg-neutral-100"
            >
              Contact
            </NavLink>
            {user && (
              <NavLink
                to="/saved-jobs"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-neutral-800 rounded-lg hover:bg-neutral-100"
              >
                Saved Jobs
              </NavLink>
            )}
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-blue-700 rounded-lg hover:bg-blue-50"
              >
                Admin Console
              </NavLink>
            )}
            <div className="pt-2 border-t border-neutral-200 space-y-2">
              <Link
                to={user ? '/profile' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
              >
                {user ? profile?.displayName || user.displayName || 'My Profile' : 'Sign In / Register'}
              </Link>
              <div className="flex justify-center pt-1">
                <PWAInstallButton />
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-neutral-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Link
                to="/"
                className="font-display text-lg font-bold tracking-tight text-neutral-950"
              >
                Growth Point Media9054
              </Link>
              <p className="mt-3 text-sm text-neutral-600 max-w-md leading-relaxed">
                An open, direct career board for organizations and candidates. Browse open roles, save favorites, publish team openings, and review applications without clutter.
              </p>
              <div className="mt-4">
                <PWAInstallButton variant="primary" />
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-neutral-900 tracking-wide">Explore</h2>
              <ul className="mt-3 space-y-2 text-sm text-neutral-600">
                <li>
                  <Link to="/jobs" className="hover:text-neutral-950 transition-colors">
                    Open Roles
                  </Link>
                </li>
                <li>
                  <Link to="/post-job" className="hover:text-neutral-950 transition-colors">
                    Post a Job
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-neutral-950 transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-neutral-950 transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-neutral-900 tracking-wide">Account</h2>
              <ul className="mt-3 space-y-2 text-sm text-neutral-600">
                {user ? (
                  <>
                    <li>
                      <Link to="/profile" className="hover:text-neutral-950 transition-colors">
                        My Profile
                      </Link>
                    </li>
                    <li>
                      <Link to="/saved-jobs" className="hover:text-neutral-950 transition-colors">
                        Saved Jobs
                      </Link>
                    </li>
                    <li>
                      <Link to="/post-job" className="hover:text-neutral-950 transition-colors">
                        My Job Postings
                      </Link>
                    </li>
                    {isAdmin && (
                      <li>
                        <Link to="/admin" className="hover:text-neutral-950 transition-colors">
                          Admin Console
                        </Link>
                      </li>
                    )}
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/login" className="hover:text-neutral-950 transition-colors">
                        Sign In
                      </Link>
                    </li>
                    <li>
                      <Link to="/register" className="hover:text-neutral-950 transition-colors">
                        Register Account
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
            <p>© {new Date().getFullYear()} Growth Point Media9054. All rights reserved.</p>
            <p>Open Career Network · London &amp; Remote</p>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
