import type { Metadata } from 'next';
import Link from 'next/link';
import { Button, Card } from '@4fx/ui';
import { paystack } from '@4fx/payments';
import { SiteNav } from '@/components/marketing/SiteNav';
import { activateSubscriptionByReference } from '@/server/subscription/activate';
import styles from './return.module.css';

export const metadata: Metadata = { title: 'Payment' };
export const dynamic = 'force-dynamic';

export default async function CheckoutReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const sp = await searchParams;
  const reference = sp.reference ?? sp.trxref;

  if (!reference) {
    return renderResult({
      ok: false,
      title: 'No reference',
      lede: 'We couldn’t identify this payment. Try again from the plans page.',
      ctaHref: '/plans',
      ctaLabel: 'Back to plans',
    });
  }

  let verified: { status: string; amount: number } | null = null;
  try {
    verified = await paystack.verifyTransaction(reference);
  } catch {
    // fall through to "verification failed"
  }

  if (!verified || verified.status !== 'success') {
    return renderResult({
      ok: false,
      title: 'Payment not confirmed',
      lede:
        'We couldn’t verify this transaction with Paystack. If your card was charged, the webhook will catch up shortly — your account will update automatically.',
      ctaHref: '/account/subscription',
      ctaLabel: 'Check subscription',
    });
  }

  // Activate idempotently. Webhook may have already processed it.
  const result = await activateSubscriptionByReference({
    reference,
    paystackEvent: 'checkout.verify',
    status: verified.status,
    amountKobo: verified.amount,
    rawPayload: verified as unknown,
  });

  if (!result.ok) {
    return renderResult({
      ok: false,
      title: 'Could not activate',
      lede: result.message,
      ctaHref: '/account/subscription',
      ctaLabel: 'Check subscription',
    });
  }

  return renderResult({
    ok: true,
    title: result.status === 'activated' ? 'You’re in.' : 'Subscription confirmed.',
    lede: 'Your membership is active. Open your account to see the details.',
    ctaHref: '/account/subscription',
    ctaLabel: 'View subscription',
  });
}

function renderResult({
  ok,
  title,
  lede,
  ctaHref,
  ctaLabel,
}: {
  ok: boolean;
  title: string;
  lede: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <>
      <SiteNav />
      <main className={styles.root}>
        <Card variant="raised" className={styles.card}>
          <div className={`${styles.icon} ${ok ? styles.iconOk : styles.iconError}`} aria-hidden="true">
            {ok ? '✓' : '!'}
          </div>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lede}>{lede}</p>
          <Link href={ctaHref}>
            <Button variant="primary" size="lg" fullWidth>
              {ctaLabel}
            </Button>
          </Link>
        </Card>
      </main>
    </>
  );
}
