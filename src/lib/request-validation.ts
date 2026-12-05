import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export async function readJsonBody(request: Request) {
  try {
    return { success: true as const, data: (await request.json()) as unknown };
  } catch {
    return {
      success: false as const,
      response: NextResponse.json(
        { error: "Request body must contain valid JSON." },
        { status: 400 },
      ),
    };
  }
}

export function validationErrorResponse(error: ZodError) {
  const issues = error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

  return NextResponse.json(
    {
      error: issues[0]?.message ?? "Invalid request.",
      issues,
    },
    { status: 400 },
  );
}

export function isValidObjectId(value: string) {
  return /^[\da-f]{24}$/i.test(value);
}
