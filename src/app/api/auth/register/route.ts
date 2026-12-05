import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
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

export async function POST(request: Request) {
  try {
    const parsed = authFormSchema("register").safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a name, valid email, and password of at least 8 characters." },
        { status: 400 },
      );
    }

    const { name, email, password } = parsed.data;
    if (!name?.trim()) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    await connectDb();
    if (await User.exists({ email })) {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 },
      );
    }

    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((value) => value.trim().toLowerCase());
    const user = await User.create({
      name: name.trim(),
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: adminEmails.includes(email) ? "admin" : "user",
    });

    return NextResponse.json(
      { user: { id: user.id, name: user.name, email: user.email } },
      { status: 201 },
    );
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 },
      );
    }

    console.error("Registration failed", error);
    const message =
      error instanceof Error && error.message.includes("MONGODB_URI")
        ? "Database is not configured. Add MONGODB_URI to .env.local and restart the server."
        : "Unable to create your account. Please try again.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
