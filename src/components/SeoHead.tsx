import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteSeoMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

const DEFAULT_META: RouteSeoMeta = {
  title: 'Growth Point Media9054 — Curated Career Board & Open Roles',
  description:
    'Browse transparent open roles, save favorites, apply directly, or publish job openings for your organization on Growth Point Media9054.',
};

const ROUTE_META: Record<string, RouteSeoMeta> = {
  '/': DEFAULT_META,
  '/jobs': {
    title: 'Open Positions — Growth Point Media9054',
    description:
      'Search and filter active roles across engineering, design, product, operations, marketing, and finance on Growth Point Media9054.',
  },
  '/post-job': {
    title: 'Post a Job — Growth Point Media9054',
    description:
      'Publish open roles for your organization, manage listing status, and review candidate applications directly on Growth Point Media9054.',
  },
  '/about': {
    title: 'About Growth Point Media9054 — Open Career Network',
    description:
      'Learn how Growth Point Media9054 connects thoughtful talent with organizations through transparent compensation and direct applications.',
  },
  '/contact': {
    title: 'Contact Hiring Desk — Growth Point Media9054',
    description:
      'Get in touch with the Growth Point Media9054 hiring desk for questions about open roles, applications, or accommodations.',
  },
  '/login': {
    title: 'Sign In — Growth Point Media9054',
    description: 'Sign in with Google to save roles, apply, and manage job postings.',
    noindex: true,
  },
  '/register': {
    title: 'Create Account — Growth Point Media9054',
    description: 'Register with Google as a job seeker or organization on Growth Point Media9054.',
    noindex: true,
  },
  '/profile': {
    title: 'My Profile — Growth Point Media9054',
    description: 'Manage your profile, saved roles, and submitted job applications.',
    noindex: true,
  },
  '/saved-jobs': {
    title: 'Saved Jobs — Growth Point Media9054',
    description: 'Review your bookmarked open positions on Growth Point Media9054.',
    noindex: true,
  },
  '/admin': {
    title: 'Admin Console — Growth Point Media9054',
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
            title: 'Role Details — Growth Point Media9054',
            description:
              'Inspect full role requirements, compensation range, and apply directly on Growth Point Media9054.',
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
