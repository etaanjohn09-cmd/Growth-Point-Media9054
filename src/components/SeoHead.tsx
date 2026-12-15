import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteSeoMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

const DEFAULT_META: RouteSeoMeta = {
  title: 'VisionPoint Studio — Curated Career Board & Open Roles',
  description:
    'Browse transparent open roles, save favorites, apply directly, or publish job openings for your organization on VisionPoint Studio.',
};

const ROUTE_META: Record<string, RouteSeoMeta> = {
  '/': DEFAULT_META,
  '/jobs': {
    title: 'Open Positions — VisionPoint Studio',
    description:
      'Search and filter active roles across engineering, design, product, operations, marketing, and finance on VisionPoint Studio.',
  },
  '/post-job': {
    title: 'Post a Job — VisionPoint Studio',
    description:
      'Publish open roles for your organization, manage listing status, and review candidate applications directly on VisionPoint Studio.',
  },
  '/about': {
    title: 'About VisionPoint Studio — Open Career Network',
    description:
      'Learn how VisionPoint Studio connects thoughtful talent with organizations through transparent compensation and direct applications.',
  },
  '/contact': {
    title: 'Contact Hiring Desk — VisionPoint Studio',
    description:
      'Get in touch with the VisionPoint Studio hiring desk for questions about open roles, applications, or accommodations.',
  },
  '/login': {
    title: 'Sign In — VisionPoint Studio',
    description: 'Sign in with Google to save roles, apply, and manage job postings.',
    noindex: true,
  },
  '/register': {
    title: 'Create Account — VisionPoint Studio',
    description: 'Register with Google as a job seeker or organization on VisionPoint Studio.',
    noindex: true,
  },
  '/profile': {
    title: 'My Profile — VisionPoint Studio',
    description: 'Manage your profile, saved roles, and submitted job applications.',
    noindex: true,
  },
  '/saved-jobs': {
    title: 'Saved Jobs — VisionPoint Studio',
    description: 'Review your bookmarked open positions on VisionPoint Studio.',
    noindex: true,
  },
  '/admin': {
    title: 'Admin Console — VisionPoint Studio',
    description: 'Platform moderation and job management console.',
    noindex: true,
  },
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta =
      ROUTE_META[pathname] ||
      (pathname.startsWith('/jobs/')
        ? {
            title: 'Role Details — VisionPoint Studio',
            description:
              'Inspect full role requirements, compensation range, and apply directly on VisionPoint Studio.',
          }
        : DEFAULT_META);

    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');

    const canonicalUrl = `${window.location.origin}${pathname}`;
    const imageUrl = `${window.location.origin}/pwa-512x512.png`;

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', imageUrl);
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);
    setMetaTag('name', 'twitter:image', imageUrl);
  }, [pathname]);

  return null;
}
