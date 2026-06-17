import type { Metadata } from 'next';
import { SiteNav } from '@/components/marketing/SiteNav';
import { LoginForm } from './LoginForm';
import styles from './login.module.css';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ verified?: string; callbackUrl?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const errorMessage = sp.error
    ? sp.error === 'CredentialsSignin'
      ? "Those credentials don't match — or your email isn't verified yet."
      : 'Sign in failed. Try again.'
    : undefined;
  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <div className={styles.intro}>
          <span className={styles.eyebrow}>4FX Gym</span>
          <h1 className={styles.title}>Welcome back.</h1>
          <p className={styles.lede}>Sign in to manage your membership.</p>
        </div>
        {sp.verified === '1' && !errorMessage && (
          <p className={styles.verified}>
            Email confirmed — sign in to continue.
          </p>
        )}
        <LoginForm callbackUrl={sp.callbackUrl} initialError={errorMessage} />
      </main>
    </>
  );
}
