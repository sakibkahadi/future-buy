import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { Purchase } from "@/models/Purchase";
import { BlockUserButton } from "@/components/BlockUserButton";
import { AppNavigation } from "@/components/AppNavigation";
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  const currentId = await currentUserId();
  if (!currentId) redirect("/login");
  await connectDb();
  const admin = await User.findById(currentId).lean();
  if (!admin || admin.role !== "admin" || admin.isBlocked)
    redirect("/dashboard");
  const users = await User.find({ role: "user" })
    .select("name email isBlocked createdAt")
    .sort({ createdAt: -1 })
    .lean();
  const ids = users.map((user) => user._id);
  const stats = await Purchase.aggregate([
    { $match: { userId: { $in: ids }, permanentlyDeletedAt: null } },
    {
      $group: {
        _id: "$userId",
        planned: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ["$status", "purchased"] },
                  { $eq: ["$deletedAt", null] },
                ],
              },
              1,
              0,
            ],
          },
        },
        purchased: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$status", "purchased"] },
                  { $eq: ["$deletedAt", null] },
                ],
              },
              1,
              0,
            ],
          },
        },
        bin: { $sum: { $cond: [{ $ne: ["$deletedAt", null] }, 1, 0] } },
      },
    },
  ]);
  const byUser = new Map(stats.map((stat) => [String(stat._id), stat]));
  return (
    <main className="app">
      <AppNavigation
        brand="FutureBuy"
        brandHref="/dashboard"
        links={[{ href: "/dashboard", label: "User dashboard" }]}
      />
      <div className="page-head">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Users & purchase activity</h1>
          <p className="muted">
            Manage access and review each user’s purchase activity.
          </p>
        </div>
      </div>
      <section className="admin-grid">
        {users.map((user) => {
          const stat = byUser.get(String(user._id)) ?? {
            planned: 0,
            purchased: 0,
            bin: 0,
          };
          return (
            <article className="admin-user" key={String(user._id)}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2>{user.name}</h2>
                  <p>{user.email}</p>
                </div>
                <span
                  className={
                    user.isBlocked
                      ? "status status-blocked"
                      : "status status-active"
                  }
                >
                  {user.isBlocked ? "Blocked" : "Active"}
                </span>
              </div>
              <div className="activity">
                <span className="planned">
                  Wishlist <b>{stat.planned}</b>
                </span>
                <span className="bought">
                  Purchased <b>{stat.purchased}</b>
                </span>
                <span className="deleted">
                  Bin <b>{stat.bin}</b>
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Link
                  className="text-sm font-semibold text-emerald-700"
                  href={`/admin/users/${user._id}`}
                >
                  View purchases
                </Link>
                <BlockUserButton
                  id={String(user._id)}
                  blocked={user.isBlocked}
                />
              </div>
            </article>
          );
        })}
        {!users.length && (
          <div className="empty">No normal users have registered yet.</div>
        )}
      </section>
    </main>
  );
}
