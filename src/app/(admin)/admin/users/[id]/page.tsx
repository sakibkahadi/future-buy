import { notFound, redirect } from "next/navigation";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { isValidObjectId } from "@/lib/request-validation";
import { Purchase } from "@/models/Purchase";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";
export default async function AdminUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const currentId = await currentUserId();
  if (!currentId) redirect("/login");

  await connectDb();
  const admin = await User.findById(currentId).lean();
  if (!admin || admin.role !== "admin" || admin.isBlocked) redirect("/dashboard");

  const { id } = await params;
  if (!isValidObjectId(id)) notFound();

  const user = await User.findOne({ _id: id, role: "user" }).lean();
  if (!user) notFound();

  const purchases = await Purchase.find({
    userId: user._id,
    permanentlyDeletedAt: null,
  })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <main>
      <div className="page-head">
        <div>
          <p className="eyebrow">User activity</p>
          <h1>{user.name}</h1>
          <p className="muted">{user.email}</p>
        </div>
      </div>
      <section className="admin-purchases">
        {purchases.map((item) => (
          <article className="admin-purchase" key={String(item._id)}>
            <div>
              <b>{item.name}</b>
              <p>
                {item.category} ·{" "}
                {new Intl.NumberFormat("en", {
                  style: "currency",
                  currency: item.currency,
                }).format(item.actualPrice ?? item.estimatedPrice)}
              </p>
            </div>
            <span
              className={
                item.deletedAt
                  ? "status deleted"
                  : item.status === "purchased"
                    ? "status bought"
                    : "status planned"
              }
            >
              {item.deletedAt
                ? "Recycle bin"
                : item.status === "purchased"
                  ? "Purchased"
                  : "Wishlist"}
            </span>
          </article>
        ))}
        {!purchases.length && (
          <div className="empty">This user has no purchases yet.</div>
        )}
      </section>
    </main>
  );
}
