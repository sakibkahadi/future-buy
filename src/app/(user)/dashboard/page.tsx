import Link from "next/link";
import { redirect } from "next/navigation";
import { AddPurchaseButton } from "@/components/AddPurchaseButton";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Purchase } from "@/models/Purchase";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  await connectDb();
  const account = await User.findById(userId).select("role").lean();
  if (account?.role === "admin") redirect("/admin");

  const items = await Purchase.find({
    userId,
    deletedAt: null,
    permanentlyDeletedAt: null,
  })
    .sort({ createdAt: -1 })
    .lean();
  const planned = items.filter(
    (item) => item.status !== "purchased" && item.status !== "cancelled",
  );
  const purchased = items.filter((item) => item.status === "purchased");
  const estimated = planned.reduce((sum, item) => sum + item.estimatedPrice, 0);
  const spent = purchased.reduce(
    (sum, item) => sum + (item.actualPrice ?? item.estimatedPrice),
    0,
  );

  return (
    <main>
      <div className="page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Your purchase plan</h1>
        </div>
        <AddPurchaseButton />
      </div>
      <section className="stats">
        <Card label="Planned items" value={planned.length} />
        <Card label="Estimated budget" value={money(estimated)} />
        <Card label="Purchased items" value={purchased.length} />
        <Card label="Money spent" value={money(spent)} />
      </section>
      <section className="panel">
        <div className="section-title">
          <div>
            <h2>Recent purchases</h2>
            <p className="muted">Your latest planned and completed purchases.</p>
          </div>
          <Link href="/purchases">View all</Link>
        </div>
        {items.length ? (
          <div className="rows">
            {items.slice(0, 6).map((item) => (
              <Link
                href={`/purchases/${item._id}`}
                className="row"
                key={String(item._id)}
              >
                <span className="dot" />
                <span>
                  <b>{item.name}</b>
                  <small>
                    {item.category} · {item.status}
                  </small>
                </span>
                <b>{money(item.actualPrice ?? item.estimatedPrice, item.currency)}</b>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">
            No purchases yet. Add your first future purchase to start planning.
          </div>
        )}
      </section>
    </main>
  );
}

function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="stat">
      <span>{label}</span>
      <b>{value}</b>
    </article>
  );
}

function money(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
