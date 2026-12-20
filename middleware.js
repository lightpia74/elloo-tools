/* ELLOO TOOLS — geo-aware language routing (Vercel Routing Middleware)
 *
 * https://ellootools.com/  -> Korean  (/)    when x-vercel-ip-country === 'KR' (or unknown)
 * https://ellootools.com/  -> English (/en/) when the visitor is outside Korea (!KR)
 * https://ellootools.com/en/ is always English for direct links / hreflang.
 *
 * Rules:
 *  1) Manual choice wins: ?lang=ko|en stores the cookie `elloo_lang` for 1 year and is never overridden by geo.
 *  2) Crawlers (Googlebot, Yeti, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, ...) are never geo-redirected,
 *     so / (ko) and /en/ (en) stay independently indexable.
 *  3) QA: the `x-elloo-geo-test` request header (2-letter country code) simulates x-vercel-ip-country for tests.
 *     (Vercel overwrites x-vercel-ip-country from the client IP, so it cannot be spoofed on production.)
 */
const BOT_RE = /googlebot|google-inspectiontool|adsbot-google|mediapartners-google|storebot-google|bingbot|bingpreview|msnbot|adidxbot|yandex|yeti\/|yeti |naverbot|daumoa|daumbot|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-web|anthropic-ai|perplexitybot|perplexity-user|applebot|duckduckbot|slurp|baiduspider|sogou|exabot|facebookexternalhit|facebot|twitterbot|linkedinbot|telegrambot|discordbot|slackbot|whatsapp|embedly|ia_archiver|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|amazonbot|cohere-ai|ccbot|meta-externalagent|headlesschrome|lighthouse|pagespeed/i;
const COOKIE_NAME = 'elloo_lang';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function pickCookie(header, name) {
  const m = (header || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  if (!m) return '';
  try { return decodeURIComponent(m[1]).toLowerCase(); } catch (e) { return m[1].toLowerCase(); }
}

export function decideRoute({ pathname = '/', search = '', country = '', cookieLang = '', userAgent = '', testCountry = '' }) {
  const p = pathname.replace(/\/+$/, '') || '/';
  const isRoot = p === '/';
  const isEn = p === '/en';
  if (!isRoot && !isEn) return null;

  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const cleanQuery = (target) => {
    const cp = new URLSearchParams(params);
    cp.delete('lang');
    const qs = cp.toString();
    return qs ? target + '?' + qs : target;
  };

  // 1) explicit choice in the URL (?lang=ko|en) — set cookie and redirect to the clean URL
  const langParam = (params.get('lang') || '').toLowerCase();
  if (langParam === 'ko' || langParam === 'en') {
    return { redirect: cleanQuery(langParam === 'en' ? '/en/' : '/'), setCookie: langParam };
  }

  // 2) explicit choice in the cookie — never overridden by geo
  const cookie = (cookieLang === 'ko' || cookieLang === 'en') ? cookieLang : '';
  if (cookie) {
    if (cookie === 'en' && isRoot) return { redirect: cleanQuery('/en/'), setCookie: null };
    if (cookie === 'ko' && isEn) return { redirect: cleanQuery('/'), setCookie: null };
    return null;
  }

  // 3) geo default only on the root path, never for crawlers
  if (isRoot) {
    if (BOT_RE.test(userAgent || '')) return null;
    const cc = String(testCountry || country || '').toUpperCase();
    if (cc && cc !== 'KR') return { redirect: cleanQuery('/en/'), setCookie: null };
  }
  return null;
}

export default function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (!(path === '/' || /^\/en\/?$/.test(path))) return;

  const country = (request.headers.get('x-vercel-ip-country') || '').toUpperCase();
  const testCountry = (request.headers.get('x-elloo-geo-test') || '').toUpperCase();
  const cookieLang = pickCookie(request.headers.get('cookie'), COOKIE_NAME);
  const userAgent = request.headers.get('user-agent') || '';

  const decision = decideRoute({
    pathname: path, search: url.search, country, cookieLang, userAgent, testCountry,
  });
  if (!decision) return; // continue -> serve the static page at this path

  // NOTE: Response.redirect() returns immutable headers on Vercel, so build the redirect Response directly.
  const headers = new Headers();
  headers.set('Location', new URL(decision.redirect, url).toString());
  headers.set('Cache-Control', 'no-store');
  headers.set('Vary', 'User-Agent, Cookie, x-vercel-ip-country');
  if (decision.setCookie) {
    headers.append('Set-Cookie', COOKIE_NAME + '=' + decision.setCookie + '; Path=/; Max-Age=' + COOKIE_MAX_AGE + '; SameSite=Lax');
  }
  return new Response(null, { status: 307, headers });
}

export const config = { matcher: ['/', '/en', '/en/:path*'] };
