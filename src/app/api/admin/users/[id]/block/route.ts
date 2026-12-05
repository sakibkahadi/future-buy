import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { connectDb } from "@/lib/db";
import { isValidObjectId } from "@/lib/request-validation";
import { User } from "@/models/User";

export async function PATCH(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if ("error" in admin) return admin.error;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  await connectDb();
  const user = await User.findOne({ _id: id, role: "user" });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  return NextResponse.json({ id: user.id, isBlocked: user.isBlocked });
}
