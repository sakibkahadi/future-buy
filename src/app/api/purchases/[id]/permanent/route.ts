import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireUser } from "@/lib/api";
import { isValidObjectId } from "@/lib/request-validation";
import { Purchase } from "@/models/Purchase";

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { error: "Invalid purchase ID." },
      { status: 400 },
    );
  }

  await connectDb();
  const item = await Purchase.findOneAndUpdate(
    {
      _id: id,
      userId: auth.userId,
      deletedAt: { $ne: null },
      permanentlyDeletedAt: null,
    },
    { permanentlyDeletedAt: new Date() },
    { new: true },
  );

  return item
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "Not found" }, { status: 404 });
}
