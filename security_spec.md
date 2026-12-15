# Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin-Only Job Publishing**: Only verified admins (`/admins/{uid}` or verified `etaanjohn09@gmail.com`) may create, update, or delete `/jobs/{jobId}` documents. Public users may only `get` or `list` jobs where `status == 'open'`.
2. **No Self-Assigned Roles**: Job seekers creating a `/users/{userId}` document must strictly have `uid == request.auth.uid`, `role == 'seeker'`, and cannot mutate `uid`, `role`, or `createdAt` after creation.
3. **PII Isolation**: `/users/{userId}` documents contain personal info (`email`, `portfolioUrl`, `location`, `bio`) and are readable only by the owning user or an admin.
4. **Relational Integrity for Saved Jobs & Applications**: A `SavedJob` (`/users/{userId}/savedJobs/{jobId}`) or `Application` (`/applications/{applicationId}`) can only be created if the referenced `/jobs/{jobId}` exists (and for applications, `status == 'open'`).
5. **Server Timestamp Enforcement**: All `createdAt`, `updatedAt`, and `savedAt` fields must equal `request.time` on creation/update, and `createdAt` is immutable after creation.
6. **Verified Identity for Writes**: All authenticated write operations require `request.auth != null && request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Non-Admin Job Creation**: Seeker tries to create `/jobs/job_evil` with valid fields -> `PERMISSION_DENIED`.
2. **Closed Job Listing Leak**: Unauthenticated user tries to read a `status: 'closed'` job -> `PERMISSION_DENIED`.
3. **Privilege Escalation on Profile Create**: User tries to create `/users/{uid}` with `role: 'admin'` -> `PERMISSION_DENIED`.
4. **Privilege Escalation on Profile Update**: User tries to update `/users/{uid}` changing `role` to `'admin'` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Profile**: User creates `/users/{uid}` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **PII Cross-User Read**: User A attempts `get` on `/users/userB` -> `PERMISSION_DENIED`.
7. **Orphaned Application**: User submits an application referencing a non-existent `jobId: 'does_not_exist'` -> `PERMISSION_DENIED`.
8. **Application Status Tampering on Create**: User creates `/applications/app1` with `status: 'shortlisted'` instead of `'submitted'` -> `PERMISSION_DENIED`.
9. **Identity Spoofing on Application**: User A submits an application with `applicantUid: 'userB'` -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: User creates `/applications/app2` with a backdated `createdAt` timestamp instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
11. **Unverified Admin Email Spoof**: User with `email: 'etaanjohn09@gmail.com'` and `email_verified: false` tries to create a job -> `PERMISSION_DENIED`.
12. **Resource Exhaustion / Oversized ID**: User attempts write at `/users/userA/savedJobs/<200-char-id>` -> `PERMISSION_DENIED`.
