import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireUser } from "@/lib/api";
import {
  isValidObjectId,
  readJsonBody,
  validationErrorResponse,
} from "@/lib/request-validation";
import { Purchase } from "@/models/Purchase";
import { purchaseSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

function invalidIdResponse() {
  return NextResponse.json({ error: "Invalid purchase ID." }, { status: 400 });
}

export async function GET(_: Request, { params }: Context) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidIdResponse();

  await connectDb();
  const item = await Purchase.findOne({
    _id: id,
    userId: auth.userId,
    deletedAt: null,
    permanentlyDeletedAt: null,
  }).lean();

  return item
    ? NextResponse.json(item)
    : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PATCH(request: Request, { params }: Context) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidIdResponse();

  const body = await readJsonBody(request);
  if (!body.success) return body.response;

  const parsed = purchaseSchema.safeParse(body.data);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  await connectDb();
  const data = parsed.data;
  const item = await Purchase.findOneAndUpdate(
    { _id: id, userId: auth.userId },
    {
      ...data,
      plannedDate: data.plannedDate || undefined,
      purchasedDate:
        data.status === "purchased"
          ? data.purchasedDate || new Date()
          : undefined,
    },
    { new: true, runValidators: true },
  );

  return item
    ? NextResponse.json(item)
    : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(_: Request, { params }: Context) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  if (!isValidObjectId(id)) return invalidIdResponse();

  await connectDb();
  const item = await Purchase.findOneAndUpdate(
    {
      _id: id,
      userId: auth.userId,
      deletedAt: null,
      permanentlyDeletedAt: null,
    },
    { deletedAt: new Date() },
    { new: true },
  );

  return item
    ? NextResponse.json({ ok: true, message: "Moved to recycle bin" })
    : NextResponse.json({ error: "Not found" }, { status: 404 });
}
