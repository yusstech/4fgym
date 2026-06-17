import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@4fx/db';
import { SiteNav } from '@/components/marketing/SiteNav';
import { ProfileForm } from './ProfileForm';
import { SignOutButton } from './SignOutButton';
import styles from './account.module.css';

export const metadata: Metadata = { title: 'Account' };

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/account');
  }

  const profile = await prisma.memberProfile.findUnique({
    where: { userId: session.user.id },
    select: {
      fullName: true,
      phone: true,
      photoUrl: true,
      emergencyContact: true,
      dob: true,
    },
  });

  if (!profile) {
    // edge case: user exists but no profile (shouldn't happen after signup)
    redirect('/login');
  }

  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>Member</span>
            <h1 className={styles.title}>{profile.fullName}</h1>
            <p className={styles.lede}>{session.user.email}</p>
          </div>
          <SignOutButton />
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Subscription</h2>
          <Link href="/account/subscription" className={styles.linkRow}>
            View plan, renewal date, and payment history →
          </Link>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Check-in</h2>
          <div className={styles.linkGroup}>
            <Link href="/account/qr" className={styles.linkRow}>
              Get your QR code for the door →
            </Link>
            <Link href="/account/attendance" className={styles.linkRow}>
              See your attendance history →
            </Link>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Classes</h2>
          <Link href="/account/classes" className={styles.linkRow}>
            View your upcoming bookings and history →
          </Link>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Profile</h2>
          <ProfileForm
            initial={{
              fullName: profile.fullName,
              phone: profile.phone ?? '',
              photoUrl: profile.photoUrl ?? '',
              emergencyContact: profile.emergencyContact ?? '',
              dob: profile.dob ? profile.dob.toISOString().slice(0, 10) : '',
            }}
          />
        </section>
      </main>
    </>
  );
}
