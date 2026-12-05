import { LogIn, UserPlus } from "lucide-react";
import { redirect } from "next/navigation";
import { AuthDialogProvider, AuthDialogTrigger } from "@/components/AuthDialog";
import { PrimaryButton } from "@/components/ui/primary-button";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    auth?: string;
    error?: string;
    verified?: string;
    verification?: string;
  }>;
}) {
  const userId = await currentUserId();
  if (userId) {
    await connectDb();
    const user = await User.findById(userId).select("role").lean();
    redirect(user?.role === "admin" ? "/admin" : "/dashboard");
  }

  const params = await searchParams;
  const initialMode =
    params.auth === "register"
      ? "register"
      : params.auth === "login" || params.error
        ? "login"
        : null;
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );

  return (
    <AuthDialogProvider
      initialMode={initialMode}
      googleEnabled={googleEnabled}
    >
      <main className="landing">
        <nav>
          <span className="brand">FutureBuy</span>
          <div>
            <AuthDialogTrigger mode="login">
              <PrimaryButton
                aria-label="Sign in"
                className="w-10 flex-none px-0 sm:w-auto sm:px-4"
              >
                <LogIn className="size-4 sm:hidden" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Sign in</span>
              </PrimaryButton>
            </AuthDialogTrigger>
            <AuthDialogTrigger mode="register">
              <PrimaryButton
                aria-label="Get started"
                className="w-10 flex-none px-0 sm:w-auto sm:px-4"
              >
                <UserPlus className="size-4 sm:hidden" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Get started</span>
              </PrimaryButton>
            </AuthDialogTrigger>
          </div>
        </nav>
        {params.verified === "1" && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            Your email is verified. You can now sign in.
          </p>
        )}
        {params.verification === "invalid" && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
          >
            This verification link is invalid or expired. Sign up again to get
            a new link.
          </p>
        )}
        {params.verification === "error" && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            We could not verify your email right now. Please try the link again
            later.
          </p>
        )}
        <section className="hero">
          <p className="eyebrow">A calmer way to spend</p>
          <h1>Make every future purchase feel intentional.</h1>
          <p>
            Plan, save for, and remember the things that matter—with one
            beautifully simple personal purchase planner.
          </p>
          <AuthDialogTrigger mode="register">
            <PrimaryButton>Start planning for free</PrimaryButton>
          </AuthDialogTrigger>
        </section>
        <section className="feature-grid">
          <article>
            <b>Plan with clarity</b>
            <span>Keep dates, priorities, prices and notes together.</span>
          </article>
          <article>
            <b>See your budget</b>
            <span>Separate planned costs from money you have spent.</span>
          </article>
          <article>
            <b>Remember every win</b>
            <span>Build a thoughtful record of completed purchases.</span>
          </article>
        </section>
      </main>
    </AuthDialogProvider>
  );
}
