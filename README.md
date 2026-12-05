This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Authentication

Authentication uses NextAuth with email/password credentials. Copy `.env.example`
to `.env.local` and set `MONGODB_URI` and `NEXTAUTH_SECRET` before running the
app. Sign-in and registration are available from the shared homepage dialog;
the `/login` and `/register` routes redirect to that dialog.
Signed-in users opening the homepage are redirected to their dashboard, and
sessions expire after 24 hours. Signing out in one tab broadcasts a sign-out to
other open tabs using the browser `BroadcastChannel` API.

Google sign-in is optional. Set both `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET` in `.env.local` to enable it. Configure this callback URL
in the Google OAuth client:

```text
http://localhost:3000/api/auth/callback/google
```

Email/password registration requires email verification before sign-in. Email
verification uses free Gmail SMTP: enable 2-Step Verification on the sender
Google account, create an App Password, then set `SMTP_USER` and
`SMTP_PASSWORD` in `.env.local` (see `.env.example`). No paid email service is
required. Verification links expire after 24 hours; signing up again with an
unverified address sends a fresh link. Accounts registered before verification
was enabled must complete verification before password sign-in. Google
sign-in uses Google's verified email status.

Email addresses are normalized before registration and protected by a unique
MongoDB index. A verified Google address that already exists uses that existing
user record rather than creating a duplicate. Add future sign-in providers in
`src/lib/auth.ts`.

Authenticated user pages live in the `(user)` route group and admin pages in
`(admin)`. These groups provide separate layouts without changing public URLs;
the admin navigation only includes admin links.

Set `ADMIN_EMAILS` in `.env.local` to a comma-separated list of administrator
email addresses. Existing accounts on that list are promoted to admin the next
time they sign in, and admins are sent to the admin panel after login.

The project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to self-host DM Sans across the app.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
