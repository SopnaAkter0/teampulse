import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createDemoProject } from "../src/lib/seed-demo";

// Local development account. Test values only: never use these anywhere real.
const DEMO_EMAIL = "demo@teampulse.test";
const DEMO_PASSWORD = "teampulse-demo";

const db = new PrismaClient();

async function main() {
  const existing = await db.user.findUnique({
    where: { email: DEMO_EMAIL },
    include: { _count: { select: { projects: true } } },
  });
  if (existing) {
    // Re-running the seed repairs a half-finished earlier run.
    if (existing._count.projects === 0) {
      await createDemoProject(db, existing.id);
      console.log(`Seed user ${DEMO_EMAIL} had no projects; added the demo project.`);
    } else {
      console.log(`Seed user ${DEMO_EMAIL} already exists, skipping.`);
    }
    return;
  }
  const user = await db.user.create({
    data: {
      name: "Sam Rivera",
      email: DEMO_EMAIL,
      workspace: "Demo workspace",
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
    },
  });
  await createDemoProject(db, user.id);
  console.log(`Seeded ${DEMO_EMAIL} / ${DEMO_PASSWORD} with the demo project.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
