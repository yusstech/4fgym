'use client';

import { useCallback, useState, useTransition } from 'react';
import { Button, Card } from '@4fx/ui';
import { ManualPanel } from './ManualPanel';
import { checkInByMemberAction } from './actions';
import type { CheckInResult } from '@/server/checkin/record';
import styles from './check-in.module.css';

/**
 * Staff fallback check-in desk. Members normally self-check-in by scanning
 * the venue QR (see /check-in/venue-qr). This screen is for walk-ins
 * without the app, forgotten phones, or anything else that needs a
 * person at the counter — staff search by name/email/phone and confirm.
 */
export function CheckInDesk() {
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [pending, startTransition] = useTransition();

  const handleMember = useCallback((memberId: string) => {
    startTransition(async () => {
      const r = await checkInByMemberAction(memberId);
      setResult(r);
    });
  }, []);

  const reset = () => setResult(null);

  return (
    <div className={styles.desk}>
      <div className={styles.workArea}>
        <ManualPanel onPick={handleMember} disabled={pending} />
      </div>

      {result && <ResultPanel result={result} onDismiss={reset} />}
    </div>
  );
}

function ResultPanel({
  result,
  onDismiss,
}: {
  result: CheckInResult;
  onDismiss: () => void;
}) {
  if (result.ok) {
    return (
      <Card variant="raised" className={`${styles.resultCard} ${styles.resultOk}`}>
        <div className={styles.resultIcon} aria-hidden="true">
          ✓
        </div>
        <div>
          <p className={styles.resultName}>{result.memberName}</p>
          <p className={styles.resultMeta}>
            {result.planName} · expires{' '}
            {result.expiresAt
              ? result.expiresAt.toLocaleDateString('en-NG')
              : 'never'}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onDismiss}>
          Next
        </Button>
      </Card>
    );
  }

  const isUpsell = result.code === 'no_active_subscription';

  return (
    <Card
      variant="raised"
      className={`${styles.resultCard} ${isUpsell ? styles.resultWarn : styles.resultErr}`}
    >
      <div className={styles.resultIcon} aria-hidden="true">
        {isUpsell ? '!' : '✗'}
      </div>
      <div>
        <p className={styles.resultName}>{result.member?.name ?? 'Not recognised'}</p>
        <p className={styles.resultMeta}>{result.message}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={onDismiss}>
        Dismiss
      </Button>
    </Card>
  );
}
