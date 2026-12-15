Markdown
# Growth Point Media9054

A curated career board and direct job application portal for discovering open roles, saving favorites, publishing team openings, and managing applications.

## Features

- **Browse & Filter Open Roles:** Search by title, company, or location, filter by department (`Engineering`, `Design`, `Product`, `Operations`, `Marketing`, `Finance`) and work model (`Remote`, `Hybrid`, `On-site`), and inspect transparent compensation ranges.
- **Direct Applications & Status Tracking:** Sign in with Google to bookmark roles, submit applications with a portfolio link and cover note, track review status (`Submitted`, `Under Review`, `Shortlisted`, `Archived`), or withdraw pending submissions.
- **Employer Job Publishing (`/post-job`):** Verified users and organizations can publish, edit, pause/close, or delete job postings and review incoming applicants in a private inbox.
- **Admin Console (`/admin`):** Moderation dashboard for managing all listings, applications, users, and contact inquiries, plus a starter-role loader.
- **Installable PWA & SEO:** Includes offline caching, an in-app install prompt, OpenGraph/Twitter share cards, `robots.txt`, `sitemap.xml`, and Schema.org structured data (`WebSite`, `WebApplication`, and `JobPosting`).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router, Tailwind CSS v4, Lucide Icons
- **Backend / Auth / Database:** Firebase Authentication (Google Sign-In) & Cloud Firestore (with strict security rules in `firestore.rules`)
- **PWA:** `vite-plugin-pwa` (Workbox service worker & web app manifest)

## Getting Started

### Prerequisites
- Node.js 20+
- npm

### Run Locally

```bash
npm install
npm run dev
The app will start at http://localhost:3000.
Build & Type Check
Bash
npm run lint
npm run build
