'use client';

import { useEffect, useState, useTransition } from 'react';
import { Badge, Button, Card, Field, Input } from '@4fx/ui';
import { searchMembersAction } from './actions';
import type { MemberSearchHit } from '@/server/checkin/search';
import styles from './check-in.module.css';

type Props = {
  onPick: (memberId: string) => void;
  disabled?: boolean;
};

export function ManualPanel({ onPick, disabled }: Props) {
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<MemberSearchHit[]>([]);
  const [searching, startSearch] = useTransition();

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      return;
    }
    const handle = setTimeout(() => {
      startSearch(async () => {
        const r = await searchMembersAction(q);
        setHits(r);
      });
    }, 200);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <Card variant="outlined" className={styles.manualCard}>
      <Field label="Search by name, phone, or email">
        {(p) => (
          <Input
            {...p}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Ada"
            autoFocus
          />
        )}
      </Field>
      {query.trim().length > 0 && query.trim().length < 2 && (
        <p className={styles.manualHint}>Type at least 2 characters.</p>
      )}
      {searching && <p className={styles.manualHint}>Searching…</p>}
      {!searching && query.trim().length >= 2 && hits.length === 0 && (
        <p className={styles.manualHint}>No matches.</p>
      )}
      {hits.length > 0 && (
        <ul className={styles.manualList}>
          {hits.map((m) => (
            <li key={m.id} className={styles.manualRow}>
              <div className={styles.manualRowInfo}>
                <p className={styles.manualRowName}>{m.fullName}</p>
                <p className={styles.manualRowMeta}>
                  {m.email} {m.phone ? `· ${m.phone}` : ''}
                </p>
              </div>
              <div className={styles.manualRowActions}>
                {m.hasActiveSubscription ? (
                  <Badge tone="success">active</Badge>
                ) : (
                  <Badge tone="warning">no sub</Badge>
                )}
                <Button
                  size="sm"
                  variant="primary"
                  disabled={disabled}
                  onClick={() => onPick(m.id)}
                >
                  Check in
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
