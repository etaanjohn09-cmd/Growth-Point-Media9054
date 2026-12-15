import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  FIELD_LIMITS,
  type Application,
  type ApplicationStatus,
  type ContactMessage,
  type Job,
  type JobFormData,
  type MessageStatus,
  type SavedJob,
  type UserProfile,
  type UserRole,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

function toMillis(ts?: Timestamp | null): number {
  if (!ts) return 0;
  try {
    return ts.toMillis();
  } catch {
    return 0;
  }
}

function clampString(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function sanitizeJobPayload(form: JobFormData, allowFeatured: boolean, fallbackFeatured = false) {
  const requirements = form.requirements
    .map((r) => clampString(r, FIELD_LIMITS.REQUIREMENT_MAX))
    .filter((r) => r.length > 0)
    .slice(0, FIELD_LIMITS.REQUIREMENTS_MAX_ITEMS);

  const benefits = form.benefits
    .map((b) => clampString(b, FIELD_LIMITS.BENEFIT_MAX))
    .filter((b) => b.length > 0)
    .slice(0, FIELD_LIMITS.BENEFITS_MAX_ITEMS);

  return {
    title: clampString(form.title, FIELD_LIMITS.JOB_TITLE_MAX),
    company: clampString(form.company, FIELD_LIMITS.COMPANY_MAX),
    department: form.department,
    location: clampString(form.location, FIELD_LIMITS.LOCATION_MAX),
    workModel: form.workModel,
    employmentType: form.employmentType,
    salaryRange: clampString(form.salaryRange, FIELD_LIMITS.SALARY_MAX),
    summary: clampString(form.summary, FIELD_LIMITS.SUMMARY_MAX),
    description: clampString(form.description, FIELD_LIMITS.DESCRIPTION_MAX),
    requirements: requirements.length > 0 ? requirements : ['Relevant industry experience'],
    benefits,
    status: form.status,
    featured: allowFeatured ? Boolean(form.featured) : fallbackFeatured,
  };
}

export async function fetchOpenJobs(): Promise<Job[]> {
  const path = 'jobs';
  try {
    const q = query(collection(db, path), where('status', '==', 'open'), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Job, 'id'>) }));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchJobById(jobId: string): Promise<Job | null> {
  if (!FIELD_LIMITS.ID_PATTERN.test(jobId)) return null;
  const path = `jobs/${jobId}`;
  try {
    const snap = await getDoc(doc(db, 'jobs', jobId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Job, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchJobsByCreator(creatorUid: string): Promise<Job[]> {
  const path = 'jobs';
  try {
    const q = query(collection(db, path), where('createdBy', '==', creatorUid), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Job, 'id'>) }));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllJobsAdmin(): Promise<Job[]> {
  const path = 'jobs';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Job, 'id'>) }));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createJob(
  form: JobFormData,
  creatorUid: string,
  isAdmin = false
): Promise<string> {
  const path = 'jobs';
  try {
    const clean = sanitizeJobPayload(form, isAdmin, false);
    const docRef = await addDoc(collection(db, path), {
      ...clean,
      createdBy: creatorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateJob(
  jobId: string,
  form: JobFormData,
  isAdmin = false,
  existingFeatured = false
): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    const clean = sanitizeJobPayload(form, isAdmin, existingFeatured);
    await updateDoc(doc(db, 'jobs', jobId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleJobStatus(jobId: string, nextStatus: 'open' | 'closed'): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteJob(jobId: string): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await deleteDoc(doc(db, 'jobs', jobId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<UserProfile>;
    return {
      uid: raw.uid || uid,
      displayName: raw.displayName || 'User',
      email: raw.email || '',
      headline: raw.headline || '',
      organizationName: raw.organizationName || '',
      location: raw.location || '',
      portfolioUrl: raw.portfolioUrl || '',
      bio: raw.bio || '',
      role: raw.role === 'employer' ? 'employer' : 'seeker',
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfile(params: {
  uid: string;
  displayName: string;
  email: string;
  role?: UserRole;
  organizationName?: string;
}): Promise<UserProfile> {
  const existing = await fetchUserProfile(params.uid);
  if (existing) return existing;

  const path = `users/${params.uid}`;
  const payload = {
    uid: params.uid,
    displayName: clampString(params.displayName || 'User', FIELD_LIMITS.NAME_MAX),
    email: clampString(params.email, FIELD_LIMITS.EMAIL_MAX),
    headline: '',
    organizationName: clampString(params.organizationName || '', FIELD_LIMITS.ORG_NAME_MAX),
    location: '',
    portfolioUrl: '',
    bio: '',
    role: params.role === 'employer' ? ('employer' as const) : ('seeker' as const),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', params.uid), payload);
    const created = await getDoc(doc(db, 'users', params.uid));
    return created.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName: string;
    email: string;
    headline: string;
    organizationName: string;
    location: string;
    portfolioUrl: string;
    bio: string;
    role: UserRole;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampString(updates.displayName || 'User', FIELD_LIMITS.NAME_MAX),
      email: clampString(updates.email, FIELD_LIMITS.EMAIL_MAX),
      headline: clampString(updates.headline, FIELD_LIMITS.HEADLINE_MAX),
      organizationName: clampString(updates.organizationName, FIELD_LIMITS.ORG_NAME_MAX),
      location: clampString(updates.location, FIELD_LIMITS.LOCATION_MAX),
      portfolioUrl: clampString(updates.portfolioUrl, FIELD_LIMITS.PORTFOLIO_MAX),
      bio: clampString(updates.bio, FIELD_LIMITS.BIO_MAX),
      role: updates.role === 'employer' ? 'employer' : 'seeker',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function registerUserProfile(params: {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  organizationName: string;
}): Promise<void> {
  const existing = await fetchUserProfile(params.uid);
  if (existing) {
    await updateUserProfile(params.uid, {
      displayName: existing.displayName || params.displayName || 'User',
      email: existing.email || params.email,
      headline: existing.headline || '',
      organizationName: params.organizationName || existing.organizationName || '',
      location: existing.location || '',
      portfolioUrl: existing.portfolioUrl || '',
      bio: existing.bio || '',
      role: params.role,
    });
    return;
  }

  const path = `users/${params.uid}`;
  try {
    await setDoc(doc(db, 'users', params.uid), {
      uid: params.uid,
      displayName: clampString(params.displayName || 'User', FIELD_LIMITS.NAME_MAX),
      email: clampString(params.email, FIELD_LIMITS.EMAIL_MAX),
      headline: '',
      organizationName: clampString(params.organizationName || '', FIELD_LIMITS.ORG_NAME_MAX),
      location: '',
      portfolioUrl: '',
      bio: '',
      role: params.role === 'employer' ? ('employer' as const) : ('seeker' as const),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    const retryExisting = await fetchUserProfile(params.uid);
    if (retryExisting) {
      await updateUserProfile(params.uid, {
        displayName: retryExisting.displayName || params.displayName || 'User',
        email: retryExisting.email || params.email,
        headline: retryExisting.headline || '',
        organizationName: params.organizationName || retryExisting.organizationName || '',
        location: retryExisting.location || '',
        portfolioUrl: retryExisting.portfolioUrl || '',
        bio: retryExisting.bio || '',
        role: params.role,
      });
    }
  }
}

export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const raw = d.data() as Partial<UserProfile>;
      return {
        uid: raw.uid || d.id,
        displayName: raw.displayName || 'User',
        email: raw.email || '',
        headline: raw.headline || '',
        organizationName: raw.organizationName || '',
        location: raw.location || '',
        portfolioUrl: raw.portfolioUrl || '',
        bio: raw.bio || '',
        role: raw.role === 'employer' ? ('employer' as const) : ('seeker' as const),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      };
    });
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSavedJobs(uid: string): Promise<SavedJob[]> {
  const path = `users/${uid}/savedJobs`;
  try {
    const q = query(collection(db, 'users', uid, 'savedJobs'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => d.data() as SavedJob);
    return items.sort((a, b) => toMillis(b.savedAt) - toMillis(a.savedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveJobForUser(uid: string, job: Job): Promise<void> {
  const path = `users/${uid}/savedJobs/${job.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedJobs', job.id), {
      jobId: job.id,
      userId: uid,
      jobTitle: clampString(job.title, FIELD_LIMITS.JOB_TITLE_MAX),
      company: clampString(job.company, FIELD_LIMITS.COMPANY_MAX),
      location: clampString(job.location, FIELD_LIMITS.LOCATION_MAX),
      salaryRange: clampString(job.salaryRange, FIELD_LIMITS.SALARY_MAX),
      savedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function unsaveJobForUser(uid: string, jobId: string): Promise<void> {
  const path = `users/${uid}/savedJobs/${jobId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedJobs', jobId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitApplication(params: {
  job: Job;
  applicantUid: string;
  applicantName: string;
  applicantEmail: string;
  portfolioUrl: string;
  coverNote: string;
}): Promise<string> {
  const path = 'applications';
  try {
    const docRef = await addDoc(collection(db, path), {
      jobId: params.job.id,
      jobOwnerUid: params.job.createdBy,
      jobTitle: clampString(params.job.title, FIELD_LIMITS.JOB_TITLE_MAX),
      company: clampString(params.job.company, FIELD_LIMITS.COMPANY_MAX),
      applicantUid: params.applicantUid,
      applicantName: clampString(params.applicantName, FIELD_LIMITS.NAME_MAX),
      applicantEmail: clampString(params.applicantEmail, FIELD_LIMITS.EMAIL_MAX),
      portfolioUrl: clampString(params.portfolioUrl, FIELD_LIMITS.PORTFOLIO_MAX),
      coverNote: clampString(params.coverNote, FIELD_LIMITS.COVER_NOTE_MAX),
      status: 'submitted' as ApplicationStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserApplications(uid: string): Promise<Application[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, path), where('applicantUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Application, 'id'>) }));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchApplicationsForJobOwner(ownerUid: string): Promise<Application[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, path), where('jobOwnerUid', '==', ownerUid), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Application, 'id'>) }));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function withdrawApplication(applicationId: string): Promise<void> {
  const path = `applications/${applicationId}`;
  try {
    await deleteDoc(doc(db, 'applications', applicationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllApplicationsAdmin(): Promise<Application[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Application, 'id'>) }));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
): Promise<void> {
  const path = `applications/${applicationId}`;
  try {
    await updateDoc(doc(db, 'applications', applicationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitContactMessage(params: {
  senderUid: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const path = 'contactMessages';
  try {
    const docRef = await addDoc(collection(db, path), {
      senderUid: params.senderUid,
      name: clampString(params.name, FIELD_LIMITS.NAME_MAX),
      email: clampString(params.email, FIELD_LIMITS.EMAIL_MAX),
      subject: clampString(params.subject, FIELD_LIMITS.SUBJECT_MAX),
      message: clampString(params.message, FIELD_LIMITS.MESSAGE_MAX),
      status: 'new' as MessageStatus,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllContactMessagesAdmin(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
    return items.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markMessageReadAdmin(messageId: string, status: MessageStatus): Promise<void> {
  const path = `contactMessages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessageAdmin(messageId: string): Promise<void> {
  const path = `contactMessages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterJobsAdmin(adminUid: string): Promise<number> {
  const starterJobs: JobFormData[] = [
    {
      title: 'Senior Frontend Systems Engineer',
      company: 'Growth Point Media9054',
      department: 'Engineering',
      location: 'London, UK',
      workModel: 'Hybrid',
      employmentType: 'Full-time',
      salaryRange: '$145k – $175k',
      summary:
        'Architect accessible, low-latency web interfaces and design system primitives using TypeScript and React.',
      description:
        'We are looking for a Senior Frontend Systems Engineer to lead the architecture of our core web applications. You will collaborate closely with product designers and backend engineers to ship fast, reliable, and accessible interfaces.\n\nIn this role, you will own component standards, performance budgets, and state management patterns across our primary customer-facing products.',
      requirements: [
        '5+ years building production TypeScript and React applications',
        'Deep familiarity with web accessibility (WCAG AA) and semantic HTML',
        'Experience optimizing rendering latency and bundle footprints',
        'Strong written communication skills for technical RFCs',
      ],
      benefits: [
        'Comprehensive health, dental, and vision coverage',
        'Annual $2,500 home studio and hardware stipend',
        '25 days paid leave plus public holidays',
        '4-day flexible hybrid week in central London',
      ],
      status: 'open',
      featured: true,
    },
    {
      title: 'Staff Product Designer',
      company: 'Northlight Labs',
      department: 'Design',
      location: 'Remote (Europe / US East)',
      workModel: 'Remote',
      employmentType: 'Full-time',
      salaryRange: '$150k – $180k',
      summary:
        'Define editorial visual systems, interaction models, and typography across our multi-platform suite.',
      description:
        'As Staff Product Designer, you will shape the visual clarity and structural discipline of our product line. Rather than chasing fleeting visual trends, we focus on clear hierarchy, calm layouts, and intuitive workflows.\n\nYou will partner directly with leadership and engineering leads from early discovery sketches through shipped production code.',
      requirements: [
        '6+ years leading end-to-end product design for web tools',
        'Portfolio demonstrating systems thinking and typographic rigor',
        'Fluency working directly in Figma and inspecting front-end CSS/Tailwind',
      ],
      benefits: [
        'Fully distributed remote schedule with quarterly team offsites',
        'Professional development and conference budget',
        'Competitive base salary and equity participation',
      ],
      status: 'open',
      featured: true,
    },
    {
      title: 'Backend Infrastructure Engineer',
      company: 'Kestrel Cloud',
      department: 'Engineering',
      location: 'New York, NY',
      workModel: 'Hybrid',
      employmentType: 'Full-time',
      salaryRange: '$155k – $185k',
      summary:
        'Build resilient APIs, authentication pipelines, and real-time data synchronization services.',
      description:
        'Join our platform engineering group to design reliable distributed services, strict authorization layers, and zero-downtime data pipelines. You will steward database reliability, observability, and API security.',
      requirements: [
        '4+ years building production Node.js, Go, or Python services',
        'Experience with relational and document databases at scale',
        'Track record designing secure, auditable API boundaries',
      ],
      benefits: [
        'Full medical, dental, and 401(k) matching',
        'Commuter benefits and catered studio lunches',
        'Generous parental and caregiver leave',
      ],
      status: 'open',
      featured: true,
    },
    {
      title: 'Technical Product Manager',
      company: 'Harbor Systems',
      department: 'Product',
      location: 'Remote',
      workModel: 'Remote',
      employmentType: 'Full-time',
      salaryRange: '$135k – $160k',
      summary:
        'Translate customer research and operational bottlenecks into crisp, prioritized engineering roadmaps.',
      description:
        'We need a detail-oriented Technical Product Manager who thrives in small, autonomous teams. You will run customer interviews, write concise product briefs, and measure post-launch outcomes without unnecessary ceremony.',
      requirements: [
        '3+ years in product management for B2B or developer software',
        'Ability to read API specs and collaborate closely with engineers',
        'Strong quantitative analysis and prioritization discipline',
      ],
      benefits: [
        'Remote-first equipment and coworking allowance',
        'Flexible working hours with core overlap',
        'Annual wellness reimbursement',
      ],
      status: 'open',
      featured: false,
    },
    {
      title: 'People & Talent Operations Lead',
      company: 'Growth Point Media9054',
      department: 'Operations',
      location: 'London, UK',
      workModel: 'On-site',
      employmentType: 'Full-time',
      salaryRange: '$95k – $115k',
      summary:
        'Steward candidate experience, structured hiring loops, and onboarding operations across all departments.',
      description:
        'You will own our direct hiring desk—ensuring every applicant receives thoughtful, timely communication and every hiring manager runs consistent, unbiased interviews.',
      requirements: [
        '3+ years in talent operations, recruiting coordination, or people ops',
        'Exceptional organization and warm, direct written communication',
        'Experience designing structured interview rubrics',
      ],
      benefits: [
        'Central London studio workspace with natural light',
        '25 days paid vacation plus winter break closure',
        'Learning stipend and coaching support',
      ],
      status: 'open',
      featured: false,
    },
    {
      title: 'Product Marketing Strategist',
      company: 'Beacon Analytics',
      department: 'Marketing',
      location: 'Remote (North America)',
      workModel: 'Remote',
      employmentType: 'Contract',
      salaryRange: '$85 – $110 / hr',
      summary:
        'Craft crisp positioning, customer case studies, and launch narratives grounded in real product capability.',
      description:
        'Partner with product and sales leadership over an initial 6-month engagement to articulate our product value in plain, verifiable language—spanning documentation, landing pages, and customer proof.',
      requirements: [
        '4+ years in B2B product marketing or technical editorial',
        'Portfolio of clear, jargon-free product launches and case studies',
      ],
      benefits: [
        'Flexible 30–40 hrs/week remote contract',
        'Potential conversion to full-time role',
      ],
      status: 'open',
      featured: false,
    },
  ];

  const path = 'jobs';
  try {
    const batch = writeBatch(db);
    for (const job of starterJobs) {
      const ref = doc(collection(db, path));
      const clean = sanitizeJobPayload(job, true, job.featured);
      batch.set(ref, {
        ...clean,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return starterJobs.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
