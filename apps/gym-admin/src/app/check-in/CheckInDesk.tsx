'use client';

import { useCallback, useState, useTransition } from 'react';
import { Button, Card } from '@4fx/ui';
import { ScannerPanel } from './ScannerPanel';
import { ManualPanel } from './ManualPanel';
import {
  checkInByMemberAction,
  checkInByTokenAction,
} from './actions';
import type { CheckInResult } from '@/server/checkin/record';
import styles from './check-in.module.css';

type Mode = 'scan' | 'manual';

export function CheckInDesk() {
  const [mode, setMode] = useState<Mode>('scan');
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [pending, startTransition] = useTransition();

  const handleToken = useCallback((token: string) => {
    startTransition(async () => {
      const r = await checkInByTokenAction(token);
      setResult(r);
    });
  }, []);

  const handleMember = useCallback((memberId: string) => {
    startTransition(async () => {
      const r = await checkInByMemberAction(memberId);
      setResult(r);
    });
  }, []);

  const reset = () => setResult(null);

  return (
    <div className={styles.desk}>
      <div className={styles.modeRow} role="tablist" aria-label="Check-in mode">
        <Button
          variant={mode === 'scan' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => {
            setMode('scan');
            reset();
          }}
          aria-pressed={mode === 'scan'}
        >
          Scan QR
        </Button>
        <Button
          variant={mode === 'manual' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => {
            setMode('manual');
            reset();
          }}
          aria-pressed={mode === 'manual'}
        >
          Search
        </Button>
      </div>

      <div className={styles.workArea}>
        {mode === 'scan' ? (
          <ScannerPanel onToken={handleToken} disabled={pending} />
        ) : (
          <ManualPanel onPick={handleMember} disabled={pending} />
        )}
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
