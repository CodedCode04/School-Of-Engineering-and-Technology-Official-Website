import { DEPARTMENTS } from './constants/departments.js';
import { PAGE_META, departmentMeta } from './constants/pageMeta.js';

const CANONICAL_HOST = 'soet.ac.in';
const PRODUCTION_WORKER_HOST = 'school-of-engineering-and-technology-official-website.soetvikramujn.workers.dev';

/**
 * What a page may load. Google is for sign-in, Turnstile for the contact form,
 * and the API and file storage are https addresses set per deployment.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' https://accounts.google.com https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com https://accounts.google.com",
  "font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https: wss:",
  "frame-src https://accounts.google.com https://challenges.cloudflare.com https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  'upgrade-insecure-requests',
].join('; ');

const SECURITY_HEADERS = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

// Public addresses that show the same page as another address.
const SAME_PAGE = { '/faculty': '/about', '/programs': '/academics', '/courses': '/academics' };

// Routes in App.jsx that search engines have no reason to list. Adding a page
// to App.jsx without adding it here or to pageMeta.js fails test/worker.test.mjs.
const PORTAL_ROUTES = [
  /^\/(login|admin-login|register|confirm-email|awaiting-approval|unauthorized)$/,
  /^\/register\/(student|teacher|hod|alumni)$/,
  /^\/verify\/[^/]+$/,
  /^\/(admin|hod|teacher|student|tpo|alumni)-dashboard$/,
  /^\/student\/(profile-completion|verification-pending|docs|portfolio)$/,
  /^\/alumni(\/(jobs|mentorship|stories|edit-profile|profile-completion))?$/,
  /^\/(manage-announcements|manage-syllabus|audit-logs|notifications|chat)$/,
  /^\/account\/password$/,
  /^\/(notifications\/send|admin\/chat-moderation)$/,
  /^\/(alumni-directory|job-referrals|mentorship-requests)$/,
];

/** Decide how to answer a page address: { status, meta?, canonical? }. */
export const resolvePage = (path) => {
  const source = SAME_PAGE[path] || path;
  if (Object.hasOwn(PAGE_META, source)) {
    // /faculty is a section of /about; the programme addresses are pages of their own.
    return { status: 200, meta: PAGE_META[source], canonical: path === '/faculty' ? '/about' : path };
  }
  const dept = DEPARTMENTS.find(({ slug }) => path === `/departments/${slug}`);
  if (dept) return { status: 200, meta: departmentMeta(dept), canonical: path };
  if (PORTAL_ROUTES.some((route) => route.test(path))) return { status: 200, noindex: true };
  return { status: 404, noindex: true };
};

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const applyMeta = (html, { title, description }, canonical) => {
  const url = `https://${CANONICAL_HOST}${canonical}`;
  const setMeta = (page, key, value) => page.replace(
    new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*`),
    (_, start) => start + escapeHtml(value),
  );
  let page = html
    .replace(/<title>[^<]*/, () => `<title>${escapeHtml(title)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_, start) => start + url);
  for (const key of ['title', 'og:title', 'twitter:title']) page = setMeta(page, key, title);
  for (const key of ['description', 'og:description', 'twitter:description']) page = setMeta(page, key, description);
  return setMeta(page, 'og:url', url);
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const isPreview = host.endsWith('.workers.dev') && host !== PRODUCTION_WORKER_HOST;

    if (!isPreview && (url.protocol !== 'https:' || host !== CANONICAL_HOST)) {
      url.protocol = 'https:';
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url, 301);
    }

    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (path === '/about.html' || path === '/pages/about.html') {
      return Response.redirect(new URL('/about', url), 301);
    }

    const isPageRoute =
      ['GET', 'HEAD'].includes(request.method) &&
      !path.split('/').pop().includes('.');
    if (!isPageRoute || path === '/') return env.ASSETS.fetch(request);

    const page = resolvePage(path);
    const shell = await env.ASSETS.fetch(new Request(new URL('/', url)));
    if (!shell.ok) return shell;

    const headers = new Headers(shell.headers);
    // These describe the unmodified home page file.
    for (const name of ['ETag', 'Last-Modified', 'Content-Length', 'Content-Encoding']) headers.delete(name);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
    if (page.noindex || isPreview) headers.set('X-Robots-Tag', 'noindex');

    const html = await shell.text();
    const body = page.meta ? applyMeta(html, page.meta, page.canonical) : html;
    return new Response(request.method === 'HEAD' ? null : body, { status: page.status, headers });
  },
};
