"use client";
import { VerifyEmail } from "@/components/VerifyEmail";
import { authClient } from "@/lib/auth/client";

// Signed in with the invited address but not verified yet: confirm it with a code, then reopen the invitation.
export function JoinVerify({ email }: { email: string }) {
  return (
    <VerifyEmail
      email={email}
      onVerified={async () => {
        // Refresh the session so the server sees emailVerified = true, then accept the invite on reload.
        await authClient.getSession({ query: { disableCookieCache: true } }).catch(() => null);
        window.location.reload();
      }}
    />
  );
}
