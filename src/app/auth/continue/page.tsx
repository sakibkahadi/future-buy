import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";

export default async function AuthenticationContinuePage() {
  const userId = await currentUserId();
  if (!userId) redirect("/?auth=login");

  await connectDb();
  const user = await User.findById(userId).select("role").lean();
  if (!user) redirect("/?auth=login");

  redirect(user.role === "admin" ? "/admin" : "/dashboard");
}
