// Security Rules TDD Specification (Dirty Dozen Verification Suite)
// Intended for verification against Firestore Rules logic & emulator test suites.

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Non-admin cannot create a job posting',
    operation: 'create',
    path: '/jobs/job_unauthorized',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { title: 'Fake Job', status: 'open', createdBy: 'seeker_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Public visitor cannot read closed jobs',
    operation: 'get',
    path: '/jobs/closed_job_1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'User cannot self-assign admin role during profile creation',
    operation: 'create',
    path: '/users/seeker_1',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { uid: 'seeker_1', role: 'admin', displayName: 'Attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'User cannot escalate role on profile update',
    operation: 'update',
    path: '/users/seeker_1',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'User cannot inject shadow fields on profile creation',
    operation: 'create',
    path: '/users/seeker_1',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { uid: 'seeker_1', role: 'seeker', isVerifiedAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'User cannot read another user profile (PII isolation)',
    operation: 'get',
    path: '/users/seeker_2',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'User cannot submit application for non-existent job',
    operation: 'create',
    path: '/applications/app_orphan',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { jobId: 'non_existent_job', applicantUid: 'seeker_1', status: 'submitted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Applicant cannot force shortlisted status on application create',
    operation: 'create',
    path: '/applications/app_tamper',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { jobId: 'open_job_1', applicantUid: 'seeker_1', status: 'shortlisted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Applicant cannot spoof another user UID on application create',
    operation: 'create',
    path: '/applications/app_spoof',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { jobId: 'open_job_1', applicantUid: 'seeker_2', status: 'submitted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'User cannot forge backdated createdAt timestamp',
    operation: 'create',
    path: '/applications/app_backdate',
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { jobId: 'open_job_1', applicantUid: 'seeker_1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unverified admin email is rejected',
    operation: 'create',
    path: '/jobs/job_spoof_admin',
    auth: { uid: 'spoof_uid', email: 'etaanjohn09@gmail.com', email_verified: false },
    payload: { title: 'Spoofed Job', status: 'open', createdBy: 'spoof_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Oversized document ID (>128 chars) is rejected',
    operation: 'create',
    path: `/users/seeker_1/savedJobs/${'a'.repeat(200)}`,
    auth: { uid: 'seeker_1', email: 'seeker@example.com', email_verified: true },
    payload: { jobId: 'a'.repeat(200), userId: 'seeker_1' },
    expected: 'PERMISSION_DENIED',
  },
];
