import type { Timestamp } from 'firebase/firestore';

export const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Operations',
  'Marketing',
  'Finance',
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const WORK_MODELS = ['Remote', 'Hybrid', 'On-site'] as const;
export type WorkModel = (typeof WORK_MODELS)[number];

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export type JobStatus = 'open' | 'closed';
export type UserRole = 'seeker' | 'employer';
export type ApplicationStatus = 'submitted' | 'reviewing' | 'shortlisted' | 'archived';
export type MessageStatus = 'new' | 'read';

export const FIELD_LIMITS = {
  JOB_TITLE_MIN: 3,
  JOB_TITLE_MAX: 140,
  COMPANY_MIN: 2,
  COMPANY_MAX: 100,
  ORG_NAME_MAX: 100,
  LOCATION_MIN: 2,
  LOCATION_MAX: 100,
  SALARY_MIN: 2,
  SALARY_MAX: 60,
  SUMMARY_MIN: 10,
  SUMMARY_MAX: 400,
  DESCRIPTION_MIN: 20,
  DESCRIPTION_MAX: 8000,
  REQUIREMENT_MAX: 300,
  REQUIREMENTS_MAX_ITEMS: 20,
  BENEFIT_MAX: 200,
  BENEFITS_MAX_ITEMS: 20,
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  HEADLINE_MAX: 160,
  PORTFOLIO_MAX: 300,
  BIO_MAX: 2000,
  COVER_NOTE_MIN: 10,
  COVER_NOTE_MAX: 4000,
  SUBJECT_MIN: 3,
  SUBJECT_MAX: 160,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 3000,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export interface Job {
  id: string;
  title: string;
  company: string;
  department: Department;
  location: string;
  workModel: WorkModel;
  employmentType: EmploymentType;
  salaryRange: string;
  summary: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: JobStatus;
  featured: boolean;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface JobFormData {
  title: string;
  company: string;
  department: Department;
  location: string;
  workModel: WorkModel;
  employmentType: EmploymentType;
  salaryRange: string;
  summary: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: JobStatus;
  featured: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  headline: string;
  organizationName: string;
  location: string;
  portfolioUrl: string;
  bio: string;
  role: UserRole;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SavedJob {
  jobId: string;
  userId: string;
  jobTitle: string;
  company: string;
  location: string;
  salaryRange: string;
  savedAt?: Timestamp | null;
}

export interface Application {
  id: string;
  jobId: string;
  jobOwnerUid: string;
  jobTitle: string;
  company: string;
  applicantUid: string;
  applicantName: string;
  applicantEmail: string;
  portfolioUrl: string;
  coverNote: string;
  status: ApplicationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ContactMessage {
  id: string;
  senderUid: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: Timestamp | null;
}
