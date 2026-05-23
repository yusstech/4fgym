/**
 * Set (or reset) a staff member's password.
 *
 *   pnpm --filter @4fx/db exec tsx prisma/set-staff-password.ts <email> [--role STAFF_ADMIN]
 *
 * Reads the password from stdin (so it doesn't end up in shell history).
 * If the user doesn't exist, creates one with role STAFF_ADMIN (or the role
 * you pass) and a placeholder staff profile.
 *
 * Examples:
 *   pnpm --filter @4fx/db exec tsx prisma/set-staff-password.ts admin@4fexellence.local
 *   pnpm --filter @4fx/db exec tsx prisma/set-staff-password.ts trainer@4fx.ng --role STAFF_TRAINER
 */
import { createInterface } from 'node:readline';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';
import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

function parseArgs(argv: string[]): { email: string; role: UserRole } {
  const email = argv[0];
  if (!email || !email.includes('@')) {
    console.error('Usage: set-staff-password.ts <email> [--role STAFF_ADMIN|STAFF_TRAINER|STAFF_RECEPTION]');
    process.exit(1);
  }
  let role: UserRole = UserRole.STAFF_ADMIN;
  const roleIdx = argv.indexOf('--role');
  if (roleIdx !== -1) {
    const value = argv[roleIdx + 1];
    if (value === 'STAFF_ADMIN' || value === 'STAFF_TRAINER' || value === 'STAFF_RECEPTION') {
      role = value;
    } else {
      console.error(`Unknown role: ${value}`);
      process.exit(1);
    }
  }
  return { email: email.toLowerCase().trim(), role };
}

function promptPassword(): Promise<string> {
  const rl = createInterface({ input, output, terminal: true });
  return new Promise((resolve) => {
    rl.question('New password (min 8, mix letters + numbers): ', (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  const { email, role } = parseArgs(process.argv.slice(2));
  const password = await promptPassword();

  if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    console.error('Password must be ≥ 8 chars and mix letters + numbers.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, staffProfile: { select: { id: true } } },
  });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        passwordHash,
        emailVerifiedAt: new Date(),
        role,
        staffProfile: existing.staffProfile
          ? undefined
          : { create: { fullName: email.split('@')[0] ?? 'Staff' } },
      },
    });
    console.info(`✓ Updated password for ${email} (role: ${role})`);
  } else {
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        emailVerifiedAt: new Date(),
        staffProfile: { create: { fullName: email.split('@')[0] ?? 'Staff' } },
      },
    });
    console.info(`✓ Created ${email} with role ${role}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
