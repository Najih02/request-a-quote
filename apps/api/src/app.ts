import express, { type ErrorRequestHandler } from "express";
import {
  CATEGORIES,
  fieldErrors,
  requestSchema,
  type ApiError,
  type FieldErrors,
  type QuoteRequest,
} from "@quotes/shared";
import { prisma } from "./db.ts";
import type { Prisma } from "./generated/prisma/client.ts";

const withQuoteCount = { _count: { select: { quotes: true } } } as const;
type Row = Prisma.RequestGetPayload<{ include: typeof withQuoteCount }>;

const toJson = (row: Row): QuoteRequest => ({
  id: row.id,
  title: row.title,
  category: row.category,
  budget: row.budgetAed.toNumber(),
  city: row.city,
  createdAt: row.createdAt.toISOString(),
  quoteCount: row._count.quotes,
});

const problem = (message: string, fields?: FieldErrors): ApiError => ({ error: { message, fields } });

export const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));

// List requests, newest first. Optional filter: ?category=Cleaning
app.get("/api/requests", async (req, res) => {
  const { category } = req.query;
  if (category !== undefined && !CATEGORIES.some((c) => c === category)) {
    res.status(400).json(problem(`Unknown category. Choose one of: ${CATEGORIES.join(", ")}.`));
    return;
  }
  const rows = await prisma.request.findMany({
    where: category === undefined ? {} : { category: category as string },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: withQuoteCount,
  });
  res.json(rows.map(toJson));
});

// Add a request.
app.post("/api/requests", async (req, res) => {
  const parsed = requestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json(problem("Please check the highlighted fields.", fieldErrors(parsed.error)));
    return;
  }
  const { budget, ...rest } = parsed.data;
  const row = await prisma.request.create({
    data: { ...rest, budgetAed: budget },
    include: withQuoteCount,
  });
  res.status(201).json(toJson(row));
});

app.use((_req, res) => {
  res.status(404).json(problem("Not found."));
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    res.status(400).json(problem("The request body is not valid JSON."));
  } else if (err?.type === "entity.too.large") {
    res.status(413).json(problem("The request body is too large."));
  } else {
    console.error(err);
    res.status(500).json(problem("Something went wrong on our side. Please try again."));
  }
};
app.use(onError);
