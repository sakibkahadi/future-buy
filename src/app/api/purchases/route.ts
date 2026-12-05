import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireUser } from "@/lib/api";
import {
  readJsonBody,
  validationErrorResponse,
} from "@/lib/request-validation";
import { Purchase } from "@/models/Purchase";
import {
  purchaseQuerySchema,
  purchaseSchema,
} from "@/lib/validations";

export async function GET(request: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const params = new URL(request.url).searchParams;
  const parsedQuery = purchaseQuerySchema.safeParse({
    status: params.get("status") || undefined,
    category: params.get("category") || undefined,
    q: params.get("q") || undefined,
    sort: params.get("sort") || undefined,
  });
  if (!parsedQuery.success) {
    return validationErrorResponse(parsedQuery.error);
  }

  await connectDb();
  const { status, category, q, sort } = parsedQuery.data;
  const filter: Record<string, unknown> = {
    userId: auth.userId,
    deletedAt: null,
    permanentlyDeletedAt: null,
  };
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (q) filter.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

  const sortOrder: Record<string, 1 | -1> =
    sort === "price"
      ? { estimatedPrice: 1 as const }
      : sort === "priority"
        ? { priority: -1 as const }
        : { plannedDate: 1 as const, createdAt: -1 as const };

  return NextResponse.json(await Purchase.find(filter).sort(sortOrder).lean());
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const body = await readJsonBody(request);
  if (!body.success) return body.response;

  const parsed = purchaseSchema.safeParse(body.data);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  await connectDb();
  const data = parsed.data;
  const purchase = await Purchase.create({
    ...data,
    userId: auth.userId,
    plannedDate: data.plannedDate || undefined,
    purchasedDate:
      data.status === "purchased"
        ? data.purchasedDate || new Date()
        : undefined,
  });

  return NextResponse.json(purchase, { status: 201 });
}
