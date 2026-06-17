'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card } from '@4fx/ui';
import styles from './qr.module.css';

type ServerResult =
  | {
      ok: true;
      memberName: string;
      planName: string | null;
      expiresAt: string | null;
      alreadyCheckedInToday: boolean;
    }
  | {
      ok: false;
      code: string;
      message: string;
    };

type Phase = 'starting' | 'scanning' | 'submitting' | 'result' | 'error';

/**
 * Member-side venue-QR scanner. Mirrors the admin ScannerPanel but
 * POSTs the scanned token to /api/checkin/self instead of running a
 * server action. On a successful read we stop the camera, show the
 * result, and let the user scan again with a button.
 */
export function SelfCheckInScanner() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);
  const lastReadAtRef = useRef(0);
  const [phase, setPhase] = useState<Phase>('starting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ServerResult | null>(null);
  const [scanNonce, setScanNonce] = useState(0);

  const submit = useCallback(async (token: string) => {
    setPhase('submitting');
    try {
      const res = await fetch('/api/checkin/self', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data: ServerResult = await res.json();
      setResult(data);
      setPhase('result');
    } catch (err) {
      setResult({
        ok: false,
        code: 'network',
        message:
          err instanceof Error
            ? `Network error: ${err.message}`
            : 'Network error — please try again.',
      });
      setPhase('result');
    }
  }, []);

  useEffect(() => {
    if (phase !== 'starting' && phase !== 'scanning') return;
    let cancelled = false;

    (async () => {
      try {
        const mod = await import('html5-qrcode');
        const Html5Qrcode = mod.Html5Qrcode;
        const elementId = 'self-checkin-reader';
        if (!containerRef.current) return;
        containerRef.current.id = elementId;

        const scanner = new Html5Qrcode(elementId);
        scannerRef.current = scanner as unknown as typeof scannerRef.current;

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText: string) => {
            if (cancelled) return;
            const now = Date.now();
            if (now - lastReadAtRef.current < 1500) return;
            lastReadAtRef.current = now;
            scanner
              .stop()
              .then(() => scanner.clear())
              .catch(() => undefined);
            void submit(decodedText);
          },
          () => undefined, // per-frame decode failures are normal
        );

        if (!cancelled) setPhase('scanning');
      } catch (err) {
        if (cancelled) return;
        setPhase('error');
        const msg = err instanceof Error ? err.message : String(err);
        setErrorMessage(
          msg.includes('Permission')
            ? 'Camera permission denied. Allow access in browser settings and reload.'
            : `Couldn't start the camera: ${msg}`,
        );
      }
    })();

    return () => {
      cancelled = true;
      const s = scannerRef.current;
      if (s) {
        s.stop()
          .then(() => s.clear())
          .catch(() => undefined);
        scannerRef.current = null;
      }
    };
    // `scanNonce` re-mounts the scanner when the user taps "Scan again".
  }, [phase, submit, scanNonce]);

  const reset = () => {
    setResult(null);
    setErrorMessage(null);
    setPhase('starting');
    setScanNonce((n) => n + 1);
  };

  if (phase === 'error') {
    return (
      <Card variant="outlined" className={styles.scannerCard}>
        <div className={styles.scannerError}>
          <p>{errorMessage}</p>
          <Button variant="primary" size="md" onClick={() => window.location.reload()}>
            Reload
          </Button>
        </div>
      </Card>
    );
  }

  if (phase === 'result' && result) {
    if (result.ok) {
      const expires = result.expiresAt
        ? new Date(result.expiresAt).toLocaleDateString('en-NG')
        : 'never';
      return (
        <Card variant="raised" className={`${styles.scannerCard} ${styles.resultOk}`}>
          <div className={styles.resultIcon} aria-hidden="true">
            ✓
          </div>
          <h2 className={styles.resultTitle}>
            {result.alreadyCheckedInToday ? "You're already in." : "You're in."}
          </h2>
          <p className={styles.resultMeta}>
            {result.memberName} · {result.planName ?? '—'} · expires {expires}
          </p>
          <Button variant="secondary" size="md" onClick={reset}>
            Scan again
          </Button>
        </Card>
      );
    }
    return (
      <Card variant="raised" className={`${styles.scannerCard} ${styles.resultErr}`}>
        <div className={styles.resultIcon} aria-hidden="true">
          ✗
        </div>
        <h2 className={styles.resultTitle}>Not checked in</h2>
        <p className={styles.resultMeta}>{result.message}</p>
        <Button variant="secondary" size="md" onClick={reset}>
          Try again
        </Button>
      </Card>
    );
  }

  return (
    <Card variant="outlined" className={styles.scannerCard}>
      <div ref={containerRef} className={styles.scannerFrame} />
      <p className={styles.scannerHint}>
        {phase === 'starting'
          ? 'Starting camera…'
          : phase === 'submitting'
            ? 'Checking you in…'
            : 'Point your camera at the front-desk QR code.'}
      </p>
    </Card>
  );
}
