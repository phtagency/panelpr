import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkEmailRateLimit,
  checkIpRateLimit,
  getRateLimitHeaders,
  isDistributedRateLimitConfigured,
  normalizeClientIp,
  resetRateLimits,
} from "./rate-limit.js";

describe("rate limiting (in-memory)", () => {
  beforeEach(() => {
    resetRateLimits();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  it("allows five attempts per IP and blocks the sixth", async () => {
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      expect((await checkIpRateLimit("203.0.113.5")).allowed).toBe(true);
    }

    const blocked = await checkIpRateLimit("203.0.113.5");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
  });

  it("keeps separate buckets per IP", async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await checkIpRateLimit("198.51.100.1");
    }

    expect((await checkIpRateLimit("198.51.100.1")).allowed).toBe(false);
    expect((await checkIpRateLimit("198.51.100.2")).allowed).toBe(true);
  });

  it("never creates a shared bucket for an empty email", async () => {
    // The pre-verification check has no email yet; it must not throttle every
    // visitor through one global bucket.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await checkEmailRateLimit("")).allowed).toBe(true);
      expect((await checkEmailRateLimit(undefined)).allowed).toBe(true);
    }
  });

  it("throttles one account independently of its IP", async () => {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      expect((await checkEmailRateLimit("Admin@Example.com")).allowed).toBe(true);
    }

    expect((await checkEmailRateLimit("admin@example.com")).allowed).toBe(false);
    expect((await checkEmailRateLimit("someone-else@example.com")).allowed).toBe(true);
  });

  it("normalises the forwarded-for header to a single client", () => {
    expect(normalizeClientIp("203.0.113.5, 70.41.3.18, 150.172.238.178")).toBe(
      "203.0.113.5",
    );
    expect(normalizeClientIp("")).toBe("unknown");
    expect(normalizeClientIp(null)).toBe("unknown");
  });

  it("exposes a Retry-After header only when blocked", () => {
    expect(getRateLimitHeaders({ allowed: true })).toEqual({});
    expect(getRateLimitHeaders({ allowed: false, retryAfter: 42 })).toEqual({
      "Retry-After": "42",
    });
  });
});

describe("rate limiting (distributed store)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    resetRateLimits();
    process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.com/";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });

  it("reports that a distributed store is configured", () => {
    expect(isDistributedRateLimitConfigured()).toBe(true);
  });

  it("counts attempts through Redis so every instance shares one window", async () => {
    let count = 0;
    const fetchMock = vi.fn(async () => {
      count += 1;
      return new Response(
        JSON.stringify([{ result: count }, { result: 1 }, { result: 60 }]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    global.fetch = fetchMock;

    expect((await checkIpRateLimit("203.0.113.9")).allowed).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cliKey(fetchMock.mock.calls[0])).toBe("ratelimit:ip:203.0.113.9");
  });

  it("blocks with a Retry-After once the Redis counter passes the limit", async () => {
    global.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify([{ result: 6 }, { result: 1 }, { result: 37 }]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const blocked = await checkIpRateLimit("203.0.113.10");
    expect(blocked).toEqual({ allowed: false, retryAfter: 37 });
  });

  it("falls back to memory when the store fails", async () => {
    global.fetch = vi.fn(async () => new Response("nope", { status: 500 }));

    // Nothing is blocked just because Redis is unhappy.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect((await checkIpRateLimit("203.0.113.11")).allowed).toBe(true);
    }
    expect((await checkIpRateLimit("203.0.113.11")).allowed).toBe(false);
  });
});

function cliKey(call) {
  const [, init] = call;
  const commands = JSON.parse(init.body);
  return commands[0][1];
}
