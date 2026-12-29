import request from "supertest";
import { afterAll, beforeEach, expect, test } from "vitest";
import { app } from "../src/app.ts";
import { prisma } from "../src/db.ts";

const valid = { title: "Paint a living room", category: "Renovation", budget: "2,500", city: "Dubai" };

beforeEach(async () => {
  await prisma.request.deleteMany(); // quotes are removed with their request
});
afterAll(() => prisma.$disconnect());

test("adds a request and lists it with its number of quotes", async () => {
  const created = await request(app).post("/api/requests").send(valid).expect(201);
  expect(created.body).toMatchObject({ ...valid, budget: 2500, quoteCount: 0 });

  await prisma.quote.createMany({
    data: [2300, 2450].map((amountAed) => ({ requestId: created.body.id, provider: "Test", amountAed })),
  });

  const list = await request(app).get("/api/requests").expect(200);
  expect(list.body).toHaveLength(1);
  expect(list.body[0]).toMatchObject({ id: created.body.id, title: valid.title, quoteCount: 2 });
});

test("filters requests by category and rejects an unknown category", async () => {
  await request(app).post("/api/requests").send(valid).expect(201);
  await request(app).post("/api/requests").send({ ...valid, title: "Move a studio", category: "Moving" }).expect(201);

  const moving = await request(app).get("/api/requests?category=Moving").expect(200);
  expect(moving.body.map((r: { title: string }) => r.title)).toEqual(["Move a studio"]);

  const unknown = await request(app).get("/api/requests?category=Nope").expect(400);
  expect(unknown.body.error.message).toContain("Unknown category");
});

test("explains each wrong field and saves nothing", async () => {
  const empty = await request(app).post("/api/requests").send({}).expect(400);
  expect(empty.body.error.fields).toEqual({
    title: "Enter a title.",
    category: "Choose a category from the list.",
    budget: "Enter a budget in AED.",
    city: "Choose a city from the list.",
  });

  const budgets = {
    abc: "Enter the budget as a number, such as 5000.",
    "1,5": "Enter the budget as a number, such as 5000.",
    "-20": "Budget must be more than 0 AED.",
    "10000001": "Budget can be at most 10,000,000 AED.",
    "9.999": "Use at most 2 decimal places.",
  };
  for (const [budget, message] of Object.entries(budgets)) {
    const res = await request(app).post("/api/requests").send({ ...valid, budget }).expect(400);
    expect(res.body.error.fields).toEqual({ budget: message });
  }

  expect(await prisma.request.count()).toBe(0);
});
