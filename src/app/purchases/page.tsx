import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { Purchase } from "@/models/Purchase";
import { DeletePurchaseButton } from "@/components/DeletePurchaseButton";
import { AppNavigation } from "@/components/AppNavigation";
import { AddPurchaseButton } from "@/components/AddPurchaseButton";
export const dynamic = "force-dynamic";
export default async function Purchases() {
  const userId = await currentUserId();
  if (!userId) redirect("/login");
  await connectDb();
  const items = await Purchase.find({
    userId,
    status: { $ne: "purchased" },
    deletedAt: null,
    permanentlyDeletedAt: null,
  })
    .sort({ plannedDate: 1, createdAt: -1 })
    .lean();
  return (
    <main className="app">
      <AppNavigation
        brand="FutureBuy"
        brandHref="/dashboard"
        links={[
          { href: "/dashboard", label: "Dashboard" },
          { href: "/recycle-bin", label: "Recycle bin" },
          { href: "/purchased", label: "History" },
        ]}
      />
      <div className="page-head">
        <div>
          <p className="eyebrow">Purchase plans</p>
          <h1>Everything ahead</h1>
        </div>
        <AddPurchaseButton />
      </div>
      <section className="cards">
        {items.map((x) => (
          <article className="purchase-card" key={String(x._id)}>
            <div className="flex justify-between">
              <span className="badge">{x.priority}</span>
              <DeletePurchaseButton id={String(x._id)} name={x.name} />
            </div>
            <Link href={`/purchases/${x._id}`}>
              <h2>{x.name}</h2>
              <p>{x.category}</p>
              <b>
                {new Intl.NumberFormat("en", {
                  style: "currency",
                  currency: x.currency,
                }).format(x.estimatedPrice)}
              </b>
              <small>
                {x.plannedDate
                  ? `Planned ${new Date(x.plannedDate).toLocaleDateString()}`
                  : "No date set"}
              </small>
            </Link>
          </article>
        ))}
        {!items.length && (
          <div className="empty">Your future purchases will appear here.</div>
        )}
      </section>
    </main>
  );
}
