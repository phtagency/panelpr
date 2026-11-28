export function isGoogleIdentity(identity) {
  return (
    typeof identity?.uid === "string" &&
    typeof identity.email === "string" &&
    identity.email_verified === true &&
    identity.firebase?.sign_in_provider === "google.com"
  );
}
