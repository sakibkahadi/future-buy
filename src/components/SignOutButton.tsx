"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PrimaryButton } from "@/components/ui/primary-button";
import {
  AUTH_BROADCAST_CHANNEL,
  SIGN_OUT_MESSAGE,
} from "@/lib/auth-broadcast";

export function SignOutButton() {
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut({ callbackUrl: "/", redirect: false });
    } catch {
      setSigningOut(false);
      toast.error("Unable to sign out. Please try again.");
      return;
    }

    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
      channel.postMessage({ type: SIGN_OUT_MESSAGE });
      channel.close();
    }

    router.replace("/");
  }

  return (
    <PrimaryButton
      type="button"
      aria-label="Sign out"
      className="w-10 flex-none px-0 md:w-auto md:px-4"
      disabled={signingOut}
      onClick={() => void handleSignOut()}
    >
      <LogOut className="size-4 md:hidden" aria-hidden="true" />
      <span className="sr-only md:not-sr-only">
        {signingOut ? "Signing out…" : "Sign out"}
      </span>
    </PrimaryButton>
  );
}
