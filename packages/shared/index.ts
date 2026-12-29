import { z } from "zod";

// Used by both the form and the API, so the rules and the wording never drift apart.

export const CATEGORIES = [
  "Cleaning",
  "Maintenance",
  "Moving",
  "Renovation",
  "Landscaping",
  "Events",
] as const;

export const CITIES = [
  "Abu Dhabi",
  "Ajman",
  "Al Ain",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
] as const;

export const MAX_BUDGET = 10_000_000;

/** Accepts 5000, "5000", "5,000" and "5,000.50"; rejects ambiguous input such as "1,5". */
function parseBudget(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const text = value.trim();
  if (text === "") return undefined;
  return /^-?(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(text)
    ? Number(text.replaceAll(",", ""))
    : NaN;
}

export const requestSchema = z.object({
  title: z
    .string("Enter a title.")
    .trim()
    .min(1, "Enter a title.")
    .min(3, "Use at least 3 characters for the title.")
    .max(100, "Keep the title to 100 characters or fewer."),
  category: z.enum(CATEGORIES, "Choose a category from the list."),
  budget: z.preprocess(
    parseBudget,
    z
      .number({
        error: (issue) =>
          issue.input === undefined || issue.input === null
            ? "Enter a budget in AED."
            : "Enter the budget as a number, such as 5000.",
      })
      .positive("Budget must be more than 0 AED.")
      .max(MAX_BUDGET, "Budget can be at most 10,000,000 AED.")
      .refine((n) => Math.round(n * 100) / 100 === n, "Use at most 2 decimal places."),
  ),
  city: z.enum(CITIES, "Choose a city from the list."),
});

export type Category = (typeof CATEGORIES)[number];
export type Field = "title" | "category" | "budget" | "city";
export type FieldErrors = Partial<Record<Field, string>>;

export type QuoteRequest = {
  id: number;
  title: string;
  category: string;
  budget: number;
  city: string;
  createdAt: string;
  quoteCount: number;
};

export type ApiError = { error: { message: string; fields?: FieldErrors } };

/** First message for each field. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as Field | undefined;
    if (key) fields[key] ??= issue.message;
  }
  return fields;
}
