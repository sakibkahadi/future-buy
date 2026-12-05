import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
export async function requireUser() {
  const userId = await currentUserId();
  if (!userId) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  return { userId };
}
export async function requireAdmin() { const auth = await requireUser(); if ("error" in auth) return auth; await connectDb(); const user = await User.findById(auth.userId).select("role isBlocked").lean(); if (!user || user.isBlocked || user.role !== "admin") return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }; return { userId: auth.userId }; }
