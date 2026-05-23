import Link from 'next/link';
import { Button } from '@4fx/ui';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.5rem',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 900,
          fontSize: 'clamp(3rem, 10vw, 6rem)',
          letterSpacing: '-0.04em',
          color: 'var(--color-text)',
        }}
      >
        404
      </h1>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: '40ch' }}>
        We couldn&apos;t find that page. It may have moved.
      </p>
      <Link href="/">
        <Button variant="primary">Back to home</Button>
      </Link>
    </main>
  );
}
