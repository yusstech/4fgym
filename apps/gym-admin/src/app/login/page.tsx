import { Button, Card, Field, Input } from '@4fx/ui';
import styles from './login.module.css';

export default function LoginPage() {
  return (
    <main className={styles.root}>
      <Card variant="raised" className={styles.card}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>4FX Gym · Admin</span>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.lede}>Staff only. Members sign in on the customer site.</p>
        </header>
        <form className={styles.form} action="/api/auth/callback/credentials" method="post">
          <Field label="Email">
            {(p) => <Input {...p} name="email" type="email" autoComplete="email" required />}
          </Field>
          <Field label="Password">
            {(p) => (
              <Input
                {...p}
                name="password"
                type="password"
                autoComplete="current-password"
                required
                minLength={8}
              />
            )}
          </Field>
          <Button type="submit" variant="primary" size="lg" fullWidth>
            Sign in
          </Button>
        </form>
      </Card>
    </main>
  );
}
