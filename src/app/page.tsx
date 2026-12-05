import { LogIn, UserPlus } from "lucide-react";
import { AuthDialogProvider, AuthDialogTrigger } from "@/components/AuthDialog";
import { PrimaryButton } from "@/components/ui/primary-button";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string; error?: string }>;
}) {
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
