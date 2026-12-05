import { redirect } from "next/navigation";
import { RecycleActions } from "@/components/RecycleActions";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Purchase } from "@/models/Purchase";

export const dynamic = "force-dynamic";
export default async function RecycleBin() {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  await connectDb();
  const items = await Purchase.find({
    userId,
    deletedAt: { $ne: null },
    permanentlyDeletedAt: null,
  })
    .sort({ deletedAt: -1 })
    .lean();

  return (
    <main>
      <div className="page-head">
        <div>
          <p className="eyebrow">Recycle bin</p>
          <h1>Recently deleted</h1>
          <p className="muted">
            Restore an item anytime, or permanently hide it from the app.
          </p>
        </div>
      </div>
      <section className="panel">
        {items.length ? (
          <div className="rows">
            {items.map((item) => (
              <div className="row" key={String(item._id)}>
                <span className="dot" />
                <span>
                  <b>{item.name}</b>
                  <small>
                    Deleted{" "}
                    {item.deletedAt
                      ? new Date(item.deletedAt).toLocaleDateString()
                      : "recently"}
                  </small>
                </span>
                <RecycleActions id={String(item._id)} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">Your recycle bin is empty.</div>
        )}
      </section>
    </main>
  );
}
