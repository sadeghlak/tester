import { hash } from "bcryptjs";
import { PrismaClient, SystemRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminName = process.env.ADMIN_NAME ?? "Main Admin";
  const adminUsername = process.env.ADMIN_USERNAME ?? "admin";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin12345";

  const passwordHash = await hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      name: adminName,
      passwordHash,
      systemRole: SystemRole.SYSTEM_ADMIN,
    },
    create: {
      name: adminName,
      username: adminUsername,
      passwordHash,
      systemRole: SystemRole.SYSTEM_ADMIN,
    },
  });
}

main()
  .catch(async (error) => {
    console.error(error);
    process.exitCode = 1;
    await prisma.$disconnect();
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
