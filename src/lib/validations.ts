import { z } from "zod";

const authFieldsSchema = z.object({
  name: z.string().optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export type AuthFormValues = z.infer<typeof authFieldsSchema>;

export function authFormSchema(mode: "login" | "register") {
  return authFieldsSchema.superRefine((values, context) => {
    if (mode !== "register") return;

    if (!values.name?.trim()) {
      context.addIssue({
        code: "custom",
        path: ["name"],
        message: "Name is required.",
      });
    } else if (values.name.trim().length > 80) {
      context.addIssue({
        code: "custom",
        path: ["name"],
        message: "Name must be 80 characters or fewer.",
      });
    }

    if (values.password.length < 8) {
      context.addIssue({
        code: "custom",
        path: ["password"],
        message: "Password must be at least 8 characters.",
      });
    }
  });
}

export const purchaseSchema = z.object({ name: z.string().min(1).max(140), description: z.string().max(2000).optional(), image: z.string().url().optional().or(z.literal("")), category: z.string().min(1), estimatedPrice: z.coerce.number().min(0), actualPrice: z.coerce.number().min(0).optional(), currency: z.string().min(1).max(5).default("USD"), productUrl: z.string().url().optional().or(z.literal("")), priority: z.enum(["low", "medium", "high", "urgent"]), status: z.enum(["planning", "saving", "ready", "purchased", "cancelled"]), plannedDate: z.string().optional(), purchasedDate: z.string().optional(), notes: z.string().max(2000).optional() });
