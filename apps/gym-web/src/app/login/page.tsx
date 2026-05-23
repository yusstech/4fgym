import type { Metadata } from 'next';
import { SiteNav } from '@/components/marketing/SiteNav';
import { LoginForm } from './LoginForm';
import styles from './login.module.css';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ verified?: string; callbackUrl?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <div className={styles.intro}>
          <span className={styles.eyebrow}>4FX Gym</span>
          <h1 className={styles.title}>Welcome back.</h1>
          <p className={styles.lede}>Sign in to manage your membership.</p>
        </div>
        {sp.verified === '1' && (
          <p className={styles.verified}>
            Email confirmed — sign in to continue.
          </p>
        )}
        <LoginForm callbackUrl={sp.callbackUrl} />
      </main>
    </>
  );
}
