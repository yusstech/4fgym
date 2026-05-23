/**
 * End-to-end smoke test for Milestone 1:
 * signup → verify → update profile, against the local Postgres.
 *
 * Run from repo root:
 *   pnpm --filter @4fx/gym-web exec tsx scripts/smoke-m1.ts
 */
import { prisma, UserRole } from '@4fx/db';
import { signUp } from '../src/server/auth/signup';
import { verifyEmail } from '../src/server/auth/verify';
import { updateProfile } from '../src/server/profile/update';

const TEST_EMAIL = `smoke-${Date.now()}@4fx.local`;
const TEST_PASSWORD = 'smoke-test-1';

function check(label: string, cond: boolean, detail?: string): void {
  if (!cond) {
    console.error(`✗ ${label}${detail ? ` — ${detail}` : ''}`);
    process.exit(1);
  }
  console.info(`✓ ${label}`);
}

async function main() {
  console.info(`Smoke email: ${TEST_EMAIL}\n`);

  // --- signup -------------------------------------------------------------
  const signupResult = await signUp(
    { email: TEST_EMAIL, password: TEST_PASSWORD, fullName: 'Smoke Tester', phone: '+2348011112222' },
    'http://localhost:3000',
  );
  check('signUp returns ok', signupResult.ok, JSON.stringify(signupResult));
  if (!signupResult.ok) return;
  const userId = signupResult.userId;

  // --- duplicate ----------------------------------------------------------
  const duplicate = await signUp(
    { email: TEST_EMAIL, password: TEST_PASSWORD, fullName: 'Dup', phone: '' },
    'http://localhost:3000',
  );
  check(
    'signUp rejects duplicate email',
    !duplicate.ok && duplicate.code === 'duplicate',
    JSON.stringify(duplicate),
  );

  // --- token in DB --------------------------------------------------------
  const token = await prisma.emailVerifyToken.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  check('email verify token written', token != null);
  if (!token) return;

  // --- verify -------------------------------------------------------------
  const verifyResult = await verifyEmail(token.token);
  check(
    'verifyEmail succeeds on first call',
    verifyResult.ok && !(verifyResult.ok && verifyResult.alreadyVerified),
    JSON.stringify(verifyResult),
  );

  const user = await prisma.user.findUnique({ where: { id: userId } });
  check('user.emailVerifiedAt is set', user?.emailVerifiedAt != null);
  check('user role is CUSTOMER', user?.role === UserRole.CUSTOMER);

  // --- verify is idempotent ----------------------------------------------
  const reverify = await verifyEmail(token.token);
  check(
    'verifyEmail is idempotent (alreadyVerified)',
    reverify.ok && reverify.alreadyVerified,
    JSON.stringify(reverify),
  );

  // --- bogus token --------------------------------------------------------
  const bogus = await verifyEmail('x'.repeat(64));
  check(
    'verifyEmail rejects unknown token',
    !bogus.ok && bogus.code === 'missing',
    JSON.stringify(bogus),
  );

  // --- update profile -----------------------------------------------------
  const update = await updateProfile(userId, {
    fullName: 'Smoke Tester (Updated)',
    phone: '+2348099998888',
    photoUrl: 'https://example.com/p.png',
    emergencyContact: 'Spouse · +2348000000000',
    dob: '1990-01-15',
  });
  check('updateProfile succeeds', update.ok, JSON.stringify(update));

  const profile = await prisma.memberProfile.findUnique({ where: { userId } });
  check('profile.fullName persisted', profile?.fullName === 'Smoke Tester (Updated)');
  check('profile.phone persisted', profile?.phone === '+2348099998888');
  check('profile.photoUrl persisted', profile?.photoUrl === 'https://example.com/p.png');
  check('profile.dob persisted as Date', profile?.dob?.toISOString().startsWith('1990-01-15'));

  // --- cleanup ------------------------------------------------------------
  await prisma.user.delete({ where: { id: userId } });
  check('cleanup: user deleted', true);

  console.info('\nAll checks passed ✔');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
