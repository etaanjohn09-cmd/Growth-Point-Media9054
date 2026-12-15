import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUserProfile } from '../lib/jobsService';
import { FIELD_LIMITS, type UserRole } from '../types';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, authReady, authError, clearAuthError, signInWithGoogle, refreshProfile } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [signingIn, setSigningIn] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('seeker');
  const [orgName, setOrgName] = useState('');

  const defaultRedirect = selectedRole === 'employer' ? '/post-job' : '/profile';
  const fromPath = (location.state as { from?: string } | null)?.from || defaultRedirect;

  useEffect(() => {
    if (authReady && user && !signingIn) {
      navigate((location.state as { from?: string } | null)?.from || '/profile', {
        replace: true,
      });
    }
  }, [authReady, user, signingIn, location.state, navigate]);

  async function handleGoogleAuth() {
    clearAuthError();
    setSigningIn(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        if (mode === 'register' && signedIn.emailVerified) {
          await registerUserProfile({
            uid: signedIn.uid,
            displayName: signedIn.displayName || 'User',
            email: signedIn.email || '',
            organizationName: selectedRole === 'employer' ? orgName.trim() : '',
            role: selectedRole,
          });
          await refreshProfile();
        }
        navigate(fromPath, { replace: true });
      }
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-md mx-auto bg-white border border-neutral-200 rounded-xl p-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
          {mode === 'register' ? 'Create Your Account' : 'Sign In to Growth Point Media9054'}
        </h1>
        <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
          {mode === 'register'
            ? 'Join with Google as a job seeker or as an organization hiring on Growth Point Media9054.'
            : 'Sign in with Google to browse and save roles, apply, or post and manage openings for your organization.'}
        </p>

        {authError && (
          <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {authError}
          </div>
        )}

        {mode === 'register' && (
          <div className="mt-6 space-y-4">
            <div>
              <p className="text-xs font-medium text-neutral-700">How do you plan to use the platform?</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('seeker')}
                  className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                    selectedRole === 'seeker'
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Job Seeker
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('employer')}
                  className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                    selectedRole === 'employer'
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Organization / Poster
                </button>
              </div>
            </div>

            {selectedRole === 'employer' && (
              <div>
                <label htmlFor="reg-org" className="block text-xs font-medium text-neutral-700">
                  Organization / Company Name (optional)
                </label>
                <input
                  id="reg-org"
                  type="text"
                  maxLength={FIELD_LIMITS.ORG_NAME_MAX}
                  placeholder="e.g., Northlight Labs"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            )}
          </div>
        )}

        <div className="mt-6 space-y-4">
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={signingIn}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <span>
              {signingIn
                ? 'Connecting to Google...'
                : mode === 'register'
                  ? 'Register with Google'
                  : 'Continue with Google'}
            </span>
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-neutral-200 space-y-2 text-xs text-neutral-600">
          <p className="font-medium text-neutral-800">With one account you can:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Save roles, apply directly, and track application updates</li>
            <li>Publish job openings for your organization or team</li>
            <li>Review candidates who apply to your posted roles</li>
          </ul>
        </div>

        <div className="mt-6 pt-5 border-t border-neutral-100 text-xs text-neutral-600 flex items-center justify-between">
          {mode === 'register' ? (
            <>
              <span>Already have an account?</span>
              <Link to="/login" className="font-medium text-blue-700 hover:text-blue-800">
                Sign In
              </Link>
            </>
          ) : (
            <>
              <span>New to Growth Point Media9054?</span>
              <Link to="/register" className="font-medium text-blue-700 hover:text-blue-800">
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
