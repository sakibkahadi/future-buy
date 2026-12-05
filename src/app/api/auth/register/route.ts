import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { isConfiguredAdminEmail } from "@/lib/admin";
import {
  createEmailVerificationToken,
  EMAIL_VERIFICATION_TTL_MS,
  sendVerificationEmail,
} from "@/lib/email-verification";
import { connectDb } from "@/lib/db";
import {
  readJsonBody,
  validationErrorResponse,
} from "@/lib/request-validation";
import { authFormSchema } from "@/lib/validations";
import { User } from "@/models/User";

function isDuplicateEmailError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function verifiedEmailConflict() {
  return NextResponse.json(
    { error: "This email is already verified. Please sign in instead." },
    { status: 409 },
  );
}

export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request);
    if (!body.success) return body.response;

    const parsed = authFormSchema("register").safeParse(body.data);
    if (!parsed.success) {
      return validationErrorResponse(parsed.error);
    }

    const { name, email, password } = parsed.data;
    if (!name?.trim()) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    await connectDb();
    let user = await User.findOne({ email });
    if (user?.emailVerifiedAt) return verifiedEmailConflict();

    const { token, tokenHash } = createEmailVerificationToken();
    const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS);
    let created = false;

    if (user) {
      if (!user.passwordHash) {
        user.passwordHash = await bcrypt.hash(password, 12);
      }
      user.emailVerificationTokenHash = tokenHash;
      user.emailVerificationExpiresAt = expiresAt;
      await user.save();
    } else {
      try {
        await User.create({
          name: name.trim(),
          email,
          passwordHash: await bcrypt.hash(password, 12),
          emailVerificationTokenHash: tokenHash,
          emailVerificationExpiresAt: expiresAt,
          role: isConfiguredAdminEmail(email) ? "admin" : "user",
        });
        created = true;
      } catch (error) {
        if (!isDuplicateEmailError(error)) throw error;

        user = await User.findOne({ email });
        if (!user) throw error;
        if (user.emailVerifiedAt) return verifiedEmailConflict();

        if (!user.passwordHash) {
          user.passwordHash = await bcrypt.hash(password, 12);
        }
        user.emailVerificationTokenHash = tokenHash;
        user.emailVerificationExpiresAt = expiresAt;
        await user.save();
      }
    }

    const baseUrl = process.env.NEXTAUTH_URL || new URL(request.url).origin;
    const verificationUrl = new URL("/api/auth/verify-email", baseUrl);
    verificationUrl.searchParams.set("token", token);
    await sendVerificationEmail(email, verificationUrl.toString());

    return NextResponse.json(
      {
        message:
          "We sent a verification link to your email. Verify it before signing in.",
      },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    console.error("Registration failed", error);
    const message =
      error instanceof Error && error.message === "EMAIL_SMTP_NOT_CONFIGURED"
        ? "Email delivery is not configured. Set SMTP_USER and SMTP_PASSWORD in .env.local."
        : error instanceof Error && error.message.includes("MONGODB_URI")
          ? "Database is not configured. Add MONGODB_URI to .env.local and restart the server."
          : "Unable to send the verification email. Check your SMTP settings and try again.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
