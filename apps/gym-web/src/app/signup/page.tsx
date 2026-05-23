import type { Metadata } from 'next';
import { SiteNav } from '@/components/marketing/SiteNav';
import { SignupForm } from './SignupForm';
import styles from './signup.module.css';

export const metadata: Metadata = { title: 'Join' };

export default function SignupPage() {
  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <div className={styles.intro}>
          <span className={styles.eyebrow}>Join 4FX Gym</span>
          <h1 className={styles.title}>Create your account.</h1>
          <p className={styles.lede}>Two minutes. Then pick a plan and we&apos;ll see you on the floor.</p>
        </div>
        <SignupForm />
      </main>
    </>
  );
}
