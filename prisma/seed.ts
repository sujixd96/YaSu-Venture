import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES = [
  "Doctors", "Dentists", "Hospitals", "Clinics", "Gyms", "Restaurants", "Cafes",
  "Hotels", "Salons", "Spas", "Lawyers", "CA Firms", "Real Estate",
  "Coaching Centers", "Schools", "Colleges", "Libraries", "Marketing Agencies",
  "Digital Agencies", "Software Companies", "Bars", "Clubs", "Interior Designers",
  "Architects", "Plumbers", "Electricians", "Car Showrooms", "Bike Showrooms",
  "Repair Centers", "Event Planners", "Wedding Planners", "Travel Agencies",
  "Local Businesses", "Custom Category",
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  const email = "sujixd96@gmail.com";
  const password = "Noteliohub@69";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", name: "Admin", passwordHash },
    create: { email, name: "Admin", role: "ADMIN", passwordHash },
  });
  console.log(`✓ Admin seeded: ${email}`);

  for (const name of CATEGORIES) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, slug: slugify(name), isCustom: name === "Custom Category" },
    });
  }
  console.log(`✓ ${CATEGORIES.length} categories seeded`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
