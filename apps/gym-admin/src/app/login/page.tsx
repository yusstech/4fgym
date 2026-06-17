import { Card } from '@4fx/ui';
import { LoginForm } from './LoginForm';
import styles from './login.module.css';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const errorMessage = sp.error
    ? sp.error === 'CredentialsSignin'
      ? "Those credentials don't match a staff account."
      : 'Sign in failed. Try again.'
    : undefined;
  return (
    <main className={styles.root}>
      <Card variant="raised" className={styles.card}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>4FX Gym · Admin</span>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.lede}>Staff only. Members sign in on the customer site.</p>
        </header>
        <LoginForm callbackUrl={sp.callbackUrl} initialError={errorMessage} />
      </Card>
    </main>
  );
}
