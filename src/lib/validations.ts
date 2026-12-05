import { z } from "zod";

const authFieldsSchema = z.object({
  name: z.string().optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required.")
    .max(254, "Email address is too long.")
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

const amountSchema = z.coerce.number().finite("Enter a valid price.").min(
  0,
  "Price cannot be negative.",
);

const optionalAmountSchema = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  amountSchema.optional(),
);

const optionalUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid URL.")
  .or(z.literal(""))
  .optional();

const optionalDateSchema = z
  .string()
  .trim()
  .optional()
  .refine(
    (value) => !value || !Number.isNaN(Date.parse(value)),
    "Enter a valid date.",
  );

export const purchaseSchema = z.object({
  name: z.string().trim().min(1, "Purchase name is required.").max(140),
  description: z.string().trim().max(2000).optional(),
  image: optionalUrlSchema,
  category: z.string().trim().min(1, "Choose a category.").max(80),
  estimatedPrice: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    amountSchema,
  ),
  actualPrice: optionalAmountSchema,
  currency: z.string().trim().min(1, "Choose a currency.").max(5).default("USD"),
  productUrl: optionalUrlSchema,
  priority: z.enum(["low", "medium", "high", "urgent"], {
    error: "Choose a valid priority.",
  }),
  status: z.enum(
    ["planning", "saving", "ready", "purchased", "cancelled"],
    { error: "Choose a valid status." },
  ),
  plannedDate: optionalDateSchema,
  purchasedDate: optionalDateSchema,
  notes: z.string().trim().max(2000).optional(),
});

export const purchaseQuerySchema = z.object({
  status: z
    .enum(["planning", "saving", "ready", "purchased", "cancelled"])
    .optional(),
  category: z.string().trim().max(80).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(["date", "price", "priority"]).optional(),
});

export const emailVerificationTokenSchema = z
  .string()
  .regex(/^[\da-f]{64}$/i, "Invalid verification token.");
