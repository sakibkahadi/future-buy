import Link from "next/link";

export default function NotFound() {
  return (
    <main className="landing grid min-h-[70vh] place-content-center gap-5">
      <p className="eyebrow">404 · Not found</p>
      <h1 className="text-3xl font-bold">We couldn’t find that page.</h1>
      <p className="muted">
        The address may be incorrect, or the page may have moved.
      </p>
      <Link className="btn w-fit" href="/">
        Go home
      </Link>
    </main>
  );
}
