'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, Card } from '@4fx/ui';
import styles from './check-in.module.css';

type Props = {
  onToken: (token: string) => void;
  disabled?: boolean;
};

/**
 * Camera-based QR scanner using html5-qrcode (dynamically imported because
 * it touches `window`/`navigator.mediaDevices`).
 *
 * After a successful read we stop the camera, debounce-lock for 1.5s, then
 * resume — so a member holding the QR up doesn't fire dozens of calls.
 */
export function ScannerPanel({ onToken, disabled }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // We hold the scanner instance loosely typed because html5-qrcode's types
  // aren't shipped cleanly across ESM/CJS — the actual surface we use is small.
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);
  const lastReadAtRef = useRef(0);
  const [status, setStatus] = useState<'starting' | 'scanning' | 'error'>('starting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const mod = await import('html5-qrcode');
        const Html5Qrcode = mod.Html5Qrcode;
        const elementId = 'gym-qr-reader';
        if (!containerRef.current) return;

        // html5-qrcode wants to own a DOM node with this exact id.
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
            onToken(decodedText);
          },
          () => {
            // per-frame decode-fail — ignore, not an error
          },
        );

        if (!cancelled) setStatus('scanning');
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        const msg = err instanceof Error ? err.message : String(err);
        setErrorMessage(
          msg.includes('Permission')
            ? 'Camera permission denied. Allow access in browser settings, then refresh.'
            : `Couldn't start camera: ${msg}`,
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
      }
    };
  }, [onToken]);

  return (
    <Card variant="outlined" className={styles.scannerCard}>
      {status === 'error' ? (
        <div className={styles.scannerError}>
          <p>{errorMessage}</p>
          <Button variant="primary" size="sm" onClick={() => window.location.reload()}>
            Reload
          </Button>
        </div>
      ) : (
        <>
          <div ref={containerRef} className={styles.scannerFrame} />
          <p className={styles.scannerHint}>
            {status === 'starting'
              ? 'Starting camera…'
              : disabled
                ? 'Processing…'
                : 'Hold a member QR steady inside the frame.'}
          </p>
        </>
      )}
    </Card>
  );
}
