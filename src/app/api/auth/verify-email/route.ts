import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { hashEmailVerificationToken } from "@/lib/email-verification";
import { emailVerificationTokenSchema } from "@/lib/validations";
import { User } from "@/models/User";

function verificationRedirect(
  request: Request,
  result: "verified" | "invalid" | "error",
) {
  const baseUrl = process.env.NEXTAUTH_URL || new URL(request.url).origin;
  const url = new URL("/", baseUrl);

  if (result === "verified") {
    url.searchParams.set("auth", "login");
    url.searchParams.set("verified", "1");
  } else {
    url.searchParams.set("auth", "register");
    url.searchParams.set("verification", result);
  }

  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function GET(request: Request) {
  const tokenResult = emailVerificationTokenSchema.safeParse(
    new URL(request.url).searchParams.get("token"),
  );
  if (!tokenResult.success) return verificationRedirect(request, "invalid");

  try {
    await connectDb();
    const now = new Date();
    const user = await User.findOneAndUpdate(
      {
        emailVerificationTokenHash: hashEmailVerificationToken(tokenResult.data),
        emailVerificationExpiresAt: { $gt: now },
        emailVerifiedAt: null,
      },
      {
        $set: { emailVerifiedAt: now },
        $unset: {
          emailVerificationTokenHash: 1,
          emailVerificationExpiresAt: 1,
        },
      },
      { new: true },
    ).select("_id");

    if (!user) return verificationRedirect(request, "invalid");
    return verificationRedirect(request, "verified");
  } catch (error) {
    console.error("Email verification failed", error);
    return verificationRedirect(request, "error");
  }
}
