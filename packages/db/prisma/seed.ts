import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@4fexellence.local' },
    update: {},
    create: {
      email: 'admin@4fexellence.local',
      role: UserRole.STAFF_ADMIN,
      emailVerifiedAt: new Date(),
      staffProfile: {
        create: {
          fullName: 'Seed Admin',
        },
      },
    },
  });

  console.info('Seeded admin user:', admin.email);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
