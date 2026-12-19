'use strict';
const crypto = require('crypto');

const COOKIE_NAME = 'date_site_auth';

function sitePassword() {
  return process.env.SITE_PASSWORD || '';
}

function authRequired() {
  return sitePassword().length > 0;
}

function expectedToken() {
  // Token is derived from the password; the password itself is never stored in a cookie.
  return crypto.createHash('sha256').update('date-site:' + sitePassword()).digest('hex');
}

function parseCookies(req) {
  const header = (req.headers && req.headers.cookie) || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  });
  return out;
}

function isAuthed(req) {
  if (!authRequired()) return true;
  const token = parseCookies(req)[COOKIE_NAME] || '';
  const expected = expectedToken();
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

function checkPassword(input) {
  if (!authRequired()) return true;
  if (typeof input !== 'string' || input.length === 0) return false;
  const a = Buffer.from(crypto.createHash('sha256').update(input).digest('hex'));
  const b = Buffer.from(crypto.createHash('sha256').update(sitePassword()).digest('hex'));
  return crypto.timingSafeEqual(a, b);
}

function authCookieHeader(req) {
  const proto = (req.headers && (req.headers['x-forwarded-proto'] || '')) || '';
  const secure = proto.includes('https') || process.env.VERCEL ? '; Secure' : '';
  return `${COOKIE_NAME}=${expectedToken()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}${secure}`;
}

function requireAuth(req, res) {
  if (isAuthed(req)) return true;
  res.statusCode = 401;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'unauthorized' }));
  return false;
}

module.exports = { authRequired, isAuthed, checkPassword, authCookieHeader, requireAuth };
