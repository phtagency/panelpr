"use strict";

// In-memory token-bucket rate limiter (per server instance).
// Protects POST /api/admin/session from brute-force / credential-stuffing
// attempts and Firebase Admin quota burn.
//
// Two independent buckets:
//   - per IP:    5 attempts per 60s window
//   - per email: 3 attempts per 60s window
//
// Both must pass; a 429 is returned with a Retry-After header when either is
// exhausted. Entries are evicted after their window expires.

const WINDOW_MS = 60_000;
const IP_LIMIT = 5;
const EMAIL_LIMIT = 3;

const ipBuckets = new Map();
const emailBuckets = new Map();

function now() {
  return Date.now();
}

function prune(map) {
  const t = now();
  for (const [key, { expiresAt }] of map) {
    if (t > expiresAt) map.delete(key);
  }
}

function consume(bucketKey, map, limit) {
  prune(map);
  const t = now();
  let entry = map.get(bucketKey);
  if (!entry || t > entry.expiresAt) {
    entry = { count: 0, expiresAt: t + WINDOW_MS };
    map.set(bucketKey, entry);
  }
  entry.count += 1;
  const remaining = Math.max(0, limit - entry.count);
  const retryAfter = entry.count > limit ? Math.ceil((entry.expiresAt - t) / 1000) : 0;
  return { allowed: entry.count <= limit, remaining, retryAfter };
}

export function checkRateLimit(ip, email) {
  const ipKey = `ip:${ip}`;
  const emailKey = `email:${email ? email.toLowerCase() : ""}`;

  const ipResult = consume(ipKey, ipBuckets, IP_LIMIT);
  if (!ipResult.allowed) {
    return { allowed: false, retryAfter: ipResult.retryAfter };
  }

  const emailResult = consume(emailKey, emailBuckets, EMAIL_LIMIT);
  if (!emailResult.allowed) {
    return { allowed: false, retryAfter: emailResult.retryAfter };
  }

  return { allowed: true };
}

export function getRateLimitHeaders(result) {
  if (!result.allowed) {
    return { "Retry-After": String(result.retryAfter) };
  }
  return {};
}