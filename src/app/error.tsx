"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PrimaryButton } from "@/components/ui/primary-button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="landing grid min-h-[70vh] place-content-center gap-5">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="text-3xl font-bold">This page couldn’t be loaded.</h1>
      <p className="muted">Try again, or return to the homepage.</p>
      <div className="flex flex-wrap gap-3">
        <PrimaryButton onClick={reset}>Try again</PrimaryButton>
        <Link className="btn" href="/">
          Go home
        </Link>
      </div>
    </main>
  );
}
