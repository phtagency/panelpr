"use strict";

// Rate limiter for POST /api/admin/session — protects against brute-force and
// credential-stuffing attempts and Firebase Admin quota burn.
//
// Two independent buckets, exposed as two separate functions so one request
// never double-counts a bucket:
//   - per IP:    5 attempts per 60s window
//   - per email: 3 attempts per 60s window (real, non-empty email only)
//
// An empty email never creates a bucket: a shared "empty" key used to cap the
// whole instance at three sign-ins per minute and blocked unrelated visitors.
//
// Storage:
//   - With UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (or the Vercel KV
//     aliases KV_REST_API_URL + KV_REST_API_TOKEN) the counters live in Redis,
//     so the limit is enforced across every server instance.
//   - Without those variables it falls back to a per-instance in-memory map,
//     which is fine for local development and single-instance deployments.
//
// Both paths return the same shape: { allowed: true } or
// { allowed: false, retryAfter: seconds }.

const WINDOW_MS = 60_000;
const WINDOW_SECONDS = WINDOW_MS / 1000;
const IP_LIMIT = 5;
const EMAIL_LIMIT = 3;
const MAX_BUCKETS = 5_000;
const REDIS_TIMEOUT_MS = 1_500;

const ipBuckets = new Map();
const emailBuckets = new Map();
const publicBuckets = new Map();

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
    // Keep the map bounded even when every request carries a unique key.
    if (!map.has(bucketKey) && map.size >= MAX_BUCKETS) {
      map.delete(map.keys().next().value);
    }
    entry = { count: 0, expiresAt: t + WINDOW_MS };
    map.set(bucketKey, entry);
  }
  entry.count += 1;
  const retryAfter = entry.count > limit ? Math.ceil((entry.expiresAt - t) / 1000) : 0;
  return { allowed: entry.count <= limit, retryAfter };
}

export function normalizeClientIp(value) {
  if (typeof value !== "string") return "unknown";
  const first = value.split(",")[0]?.trim();
  return first || "unknown";
}

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (typeof url !== "string" || typeof token !== "string") return null;
  if (!url.trim() || !token.trim()) return null;

  return { url: url.trim().replace(/\/+$/, ""), token: token.trim() };
}

/**
 * Increments a Redis counter and returns whether the attempt is allowed plus the
 * remaining window. Throws when the store is unreachable so the caller can fall
 * back to memory.
 */
async function consumeRedis(config, bucketKey, limit) {
  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", bucketKey],
      ["EXPIRE", bucketKey, String(WINDOW_SECONDS), "NX"],
      ["TTL", bucketKey],
    ]),
    signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Rate limit store responded with ${response.status}.`);
  }

  const payload = await response.json();
  const count = Number(payload?.[0]?.result ?? 0);

  if (!Number.isFinite(count) || count <= 0) {
    throw new Error("Rate limit store returned an unexpected result.");
  }

  const ttl = Number(payload?.[2]?.result ?? WINDOW_SECONDS);
  const retryAfter = Number.isFinite(ttl) && ttl > 0 ? ttl : WINDOW_SECONDS;

  return count <= limit ? { allowed: true } : { allowed: false, retryAfter };
}

/**
 * Consumes one attempt from `bucketKey` using Redis when configured, otherwise
 * the in-process map. A store failure never blocks a legitimate sign-in: it
 * degrades to per-instance enforcement and logs why.
 */
async function consumeAttempt(bucketKey, map, limit) {
  const config = getRedisConfig();

  if (config) {
    try {
      return await consumeRedis(config, bucketKey, limit);
    } catch (error) {
      console.error("Rate limiting fell back to in-memory storage.", {
        name: error instanceof Error ? error.name : typeof error,
      });
    }
  }

  return consume(bucketKey, map, limit);
}

/** Per-IP bucket. Call once per request, before any expensive work. */
export async function checkIpRateLimit(ip) {
  return consumeAttempt(`ratelimit:ip:${normalizeClientIp(ip)}`, ipBuckets, IP_LIMIT);
}

/**
 * Per-account bucket. Call only once a verified email is available.
 * An empty/missing email is always allowed — it must never create a bucket that
 * every caller shares.
 */
export async function checkEmailRateLimit(email) {
  const key = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!key) return { allowed: true };

  return consumeAttempt(`ratelimit:email:${key}`, emailBuckets, EMAIL_LIMIT);
}

/** True when a distributed store is configured. */
export function isDistributedRateLimitConfigured() {
  return getRedisConfig() !== null;
}

/**
 * Generic per-client bucket for public endpoints (the Knowledge Panel check).
 * `key` is normally an IP address; callers choose the limit.
 */
export async function checkPublicRateLimit(key, limit = 20) {
  const safeLimit = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Number(limit) : 20;
  return consumeAttempt(`ratelimit:public:${key}`, publicBuckets, safeLimit);
}

export function getRateLimitHeaders(result) {
  if (!result?.allowed) {
    return { "Retry-After": String(result.retryAfter || WINDOW_SECONDS) };
  }
  return {};
}

/** Test/dev helper: forget every recorded attempt. */
export function resetRateLimits() {
  ipBuckets.clear();
  emailBuckets.clear();
}