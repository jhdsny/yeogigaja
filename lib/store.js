'use strict';
const fs = require('fs');
const path = require('path');

const MARKS_KEY = 'date-app:marks';
const BLOB_PATHNAME = 'date-app/marks.json';

// Storage backends, in priority order:
// 1) Upstash Redis (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)
// 2) Vercel Blob (BLOB_READ_WRITE_TOKEN, via @vercel/blob)
// 3) Local file fallback (development only; on Vercel this lands in /tmp and is ephemeral)
function storageKind() {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) return 'upstash';
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'blob';
  return 'file';
}

function localFilePath() {
  if (process.env.MARKS_FILE) return process.env.MARKS_FILE;
  if (process.env.VERCEL) return '/tmp/date-app-marks.json';
  return path.join(process.cwd(), '.data', 'marks.json');
}

async function upstash(commandPath, body) {
  const base = process.env.UPSTASH_REDIS_REST_URL.replace(/\/$/, '');
  const res = await fetch(`${base}/${commandPath}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      'Content-Type': 'text/plain',
    },
    body,
  });
  if (!res.ok) throw new Error(`Upstash request failed: ${res.status}`);
  return res.json();
}

async function readMarks() {
  const kind = storageKind();
  if (kind === 'upstash') {
    const data = await upstash(`get/${encodeURIComponent(MARKS_KEY)}`);
    return data && data.result ? JSON.parse(data.result) : {};
  }
  if (kind === 'blob') {
    const blob = require('@vercel/blob');
    if (typeof blob.get === 'function') {
      const result = await blob.get(BLOB_PATHNAME, { access: 'private' });
      if (!result || !result.stream) return {};
      const text = await new Response(result.stream).text();
      return text ? JSON.parse(text) : {};
    }
    const { blobs } = await blob.list({ prefix: BLOB_PATHNAME, limit: 1 });
    if (!blobs.length) return {};
    const res = await fetch(blobs[0].url, { cache: 'no-store' });
    if (!res.ok) return {};
    return res.json();
  }
  try {
    return JSON.parse(fs.readFileSync(localFilePath(), 'utf8'));
  } catch {
    return {};
  }
}

async function writeMarks(marks) {
  const kind = storageKind();
  const payload = JSON.stringify(marks);
  if (kind === 'upstash') {
    await upstash(`set/${encodeURIComponent(MARKS_KEY)}`, payload);
    return;
  }
  if (kind === 'blob') {
    const { put } = require('@vercel/blob');
    await put(BLOB_PATHNAME, payload, {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 0,
    });
    return;
  }
  const file = localFilePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, payload);
}

module.exports = { readMarks, writeMarks, storageKind };
