import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { Card } from '@4fx/ui';
import styles from './venue-qr.module.css';

export const metadata: Metadata = { title: 'Front-desk QR · 4FX Admin' };
// Disable static rendering — we read env on the server and want the latest.
export const dynamic = 'force-dynamic';

export default async function VenueQrPage() {
  const token = process.env.VENUE_CHECKIN_TOKEN ?? '';

  if (!token) {
    return (
      <main className={styles.root}>
        <Card variant="raised" className={styles.card}>
          <h1 className={styles.title}>Not configured</h1>
          <p className={styles.lede}>
            Set <code>VENUE_CHECKIN_TOKEN</code> in <code>.env.local</code> for both
            <code> gym-web</code> and <code>gym-admin</code>, then restart the dev server.
          </p>
          <p className={styles.fineprint}>
            Generate one with:{' '}
            <code>node -e &quot;console.log(require(&apos;node:crypto&apos;).randomBytes(32).toString(&apos;hex&apos;))&quot;</code>
          </p>
        </Card>
      </main>
    );
  }

  const svg = await QRCode.toString(token, {
    type: 'svg',
    errorCorrectionLevel: 'H', // high — printable QRs scuff and crease
    margin: 2,
    color: { dark: '#09090b', light: '#ffffff' },
  });

  return (
    <main className={styles.root}>
      <header className={styles.toolbar}>
        <Link href="/check-in" className={styles.back}>
          ← Back to check-in
        </Link>
        <button type="button" className={styles.printButton} data-print>
          Print
        </button>
      </header>

      <Card variant="raised" className={styles.poster}>
        <header className={styles.posterHeader}>
          <span className={styles.posterEyebrow}>4FX GYM</span>
          <h1 className={styles.posterTitle}>Check yourself in.</h1>
          <p className={styles.posterLede}>
            Open the 4FX Gym app on your phone, tap <strong>Check in</strong>, and scan this code.
          </p>
        </header>

        <div className={styles.qrFrame} dangerouslySetInnerHTML={{ __html: svg }} aria-label="Front-desk check-in QR code" />

        <footer className={styles.posterFooter}>
          <span className={styles.posterStep}>1 · Open the app</span>
          <span className={styles.posterStep}>2 · Tap Check in</span>
          <span className={styles.posterStep}>3 · Scan this code</span>
        </footer>
      </Card>

      {/* Bind the Print button without needing a client component. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.querySelector('[data-print]').addEventListener('click', () => window.print());`,
        }}
      />
    </main>
  );
}
