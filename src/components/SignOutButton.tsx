"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { PrimaryButton } from "@/components/ui/primary-button";

export function SignOutButton() {
  return (
    <PrimaryButton
      type="button"
      aria-label="Sign out"
      className="w-10 flex-none px-0 md:w-auto md:px-4"
      onClick={() => void signOut({ callbackUrl: "/" })}
    >
      <LogOut className="size-4 md:hidden" aria-hidden="true" />
      <span className="sr-only md:not-sr-only">Sign out</span>
    </PrimaryButton>
  );
}
