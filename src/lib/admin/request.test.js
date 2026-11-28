import { describe, expect, it } from "vitest";
import { isSameOriginRequest } from "./request.js";

function makeRequest({ url, headers = {} }) {
  const lookup = new Map(
    Object.entries(headers).map(([name, value]) => [name.toLowerCase(), value]),
  );
  return {
    url,
    headers: { get: (name) => lookup.get(name.toLowerCase()) ?? null },
  };
}

describe("isSameOriginRequest", () => {
  it("accepts a direct same-host request (localhost)", () => {
    const request = makeRequest({
      url: "http://localhost:3000/api/admin/session",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });
    expect(isSameOriginRequest(request)).toBe(true);
  });

  it("accepts a Vercel request where host and origin match", () => {
    const request = makeRequest({
      url: "https://panelpr.vercel.app/api/admin/session",
      headers: {
        host: "panelpr.vercel.app",
        "x-forwarded-host": "panelpr.vercel.app",
        "x-forwarded-proto": "https",
        origin: "https://panelpr.vercel.app",
      },
    });
    expect(isSameOriginRequest(request)).toBe(true);
  });

  it("accepts a custom domain forwarded over a proxy", () => {
    const request = makeRequest({
      url: "https://internal-deployment.vercel.app/api/admin/session",
      headers: {
        host: "internal-deployment.vercel.app",
        "x-forwarded-host": "panelpr.com",
        "x-forwarded-proto": "https",
        origin: "https://panelpr.com",
      },
    });
    expect(isSameOriginRequest(request)).toBe(true);
  });

  it("accepts a proxy that appends to x-forwarded-host and changes case", () => {
    const request = makeRequest({
      url: "https://internal/api/admin/session",
      headers: {
        host: "internal",
        "x-forwarded-host": "WWW.PanelPR.com, proxy.internal",
        origin: "https://www.panelpr.com",
      },
    });
    expect(isSameOriginRequest(request)).toBe(true);
  });

  it("rejects a cross-site origin", () => {
    const request = makeRequest({
      url: "https://panelpr.vercel.app/api/admin/session",
      headers: {
        host: "panelpr.vercel.app",
        "x-forwarded-host": "panelpr.vercel.app",
        origin: "https://evil.example",
      },
    });
    expect(isSameOriginRequest(request)).toBe(false);
  });

  it("rejects a missing or non-http origin", () => {
    expect(
      isSameOriginRequest(
        makeRequest({
          url: "https://panelpr.vercel.app/api/admin/session",
          headers: { host: "panelpr.vercel.app" },
        }),
      ),
    ).toBe(false);

    expect(
      isSameOriginRequest(
        makeRequest({
          url: "https://panelpr.vercel.app/api/admin/session",
          headers: { host: "panelpr.vercel.app", origin: "null" },
        }),
      ),
    ).toBe(false);
  });

  it("rejects when no trusted host header is available", () => {
    const request = makeRequest({
      url: "not-a-url",
      headers: { origin: "https://panelpr.com" },
    });
    expect(isSameOriginRequest(request)).toBe(false);
  });
});
