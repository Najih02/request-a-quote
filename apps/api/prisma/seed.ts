import { prisma } from "../src/db.ts";

// Sample data, added only when the database is empty.
const samples = [
  { title: "Deep clean for a two-bedroom apartment", category: "Cleaning", budget: 850, city: "Dubai", quotes: [780, 820, 900, 845] },
  { title: "AC servicing for six split units", category: "Maintenance", budget: 1200, city: "Sharjah", quotes: [1150, 1080] },
  { title: "Villa move from Al Reem to Khalifa City", category: "Moving", budget: 4500, city: "Abu Dhabi", quotes: [4200, 4750, 4400] },
  { title: "Kitchen renovation with stone worktops", category: "Renovation", budget: 68000, city: "Dubai", quotes: [64500, 71000, 69800, 66000, 72500] },
  { title: "Courtyard planting and drip irrigation", category: "Landscaping", budget: 15500, city: "Al Ain", quotes: [14900] },
  { title: "Garden engagement dinner for forty guests", category: "Events", budget: 22000, city: "Ras Al Khaimah", quotes: [] },
];

if ((await prisma.request.count()) === 0) {
  for (const [i, { quotes, budget, ...rest }] of samples.entries()) {
    await prisma.request.create({
      data: {
        ...rest,
        budgetAed: budget,
        createdAt: new Date(Date.now() - (i + 1) * 20 * 3_600_000),
        quotes: { create: quotes.map((amountAed, n) => ({ provider: `Sample provider ${n + 1}`, amountAed })) },
      },
    });
  }
  console.log("Sample requests added.");
}
await prisma.$disconnect();
