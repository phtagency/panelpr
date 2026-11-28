import { describe, expect, it } from "vitest";
import {
  describeSignInError,
  genericSignInError,
  missingConfigSignInError,
} from "./sign-in-errors.js";

describe("describeSignInError", () => {
  it("explains unauthorized domains (the usual Vercel/localhost difference)", () => {
    const result = describeSignInError({ code: "auth/unauthorized-domain" });
    expect(result.code).toBe("auth/unauthorized-domain");
    expect(result.message).toContain("Authorized domains");
  });

  it("explains blocked pop-ups and API-key restrictions", () => {
    expect(describeSignInError({ code: "auth/popup-blocked" }).message).toContain(
      "pop-ups",
    );
    const referrer = describeSignInError({
      code: "auth/requests-from-referer-https://example.com-are-blocked.",
    });
    expect(referrer.message).toContain("HTTP-referrer");
  });

  it("flags a client bundle built without the public Firebase env vars", () => {
    const error = new Error(
      "Missing Firebase client configuration: NEXT_PUBLIC_FIREBASE_API_KEY",
    );
    const result = describeSignInError(error);
    expect(result.message).toBe(missingConfigSignInError);
    expect(result.code).toBe("");
  });

  it("falls back to a generic message but keeps the raw code", () => {
    const result = describeSignInError({ code: "auth/some-new-code" });
    expect(result.message).toBe(genericSignInError);
    expect(result.code).toBe("auth/some-new-code");

    expect(describeSignInError(undefined).message).toBe(genericSignInError);
  });
});
