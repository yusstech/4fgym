import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Button, Card, Field, Input } from '@4fx/ui';
import { listPaymentEvents, type PaymentStatusFilter } from '@/server/payments/list';
import { formatNaira } from '@/lib/money';
import styles from './payments.module.css';

export const metadata: Metadata = { title: 'Payments · 4FX Admin' };
export const dynamic = 'force-dynamic';

const STATUS_OPTIONS: { value: PaymentStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'success', label: 'Success' },
  { value: 'failed', label: 'Failed' },
  { value: 'other', label: 'Other' },
];

const LAGOS_TZ = 'Africa/Lagos';
const dateTimeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: LAGOS_TZ,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function statusBadge(status: string) {
  if (status === 'success') return <Badge tone="success">Success</Badge>;
  if (status === 'failed') return <Badge tone="danger">Failed</Badge>;
  if (status === 'abandoned') return <Badge tone="warning">Abandoned</Badge>;
  return <Badge tone="neutral">{status}</Badge>;
}

function shortRef(ref: string): string {
  // Paystack references run long; show prefix + last 6 so they're still
  // greppable in logs without dominating the table.
  if (ref.length <= 18) return ref;
  return `${ref.slice(0, 10)}…${ref.slice(-6)}`;
}

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const result = await listPaymentEvents({
    status: sp.status ?? 'all',
    search: sp.search ?? '',
    page: sp.page ?? '1',
    pageSize: 20,
  });

  const activeStatus = (sp.status as PaymentStatusFilter) || 'all';
  const search = sp.search ?? '';

  function pageLink(page: number): string {
    const params = new URLSearchParams();
    if (activeStatus !== 'all') params.set('status', activeStatus);
    if (search) params.set('search', search);
    if (page !== 1) params.set('page', String(page));
    const qs = params.toString();
    return qs ? `/payments?${qs}` : '/payments';
  }

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin</span>
          <h1 className={styles.title}>Payments</h1>
          <p className={styles.lede}>
            Every Paystack webhook event, joined to the subscription it activated.
            Click a member to see their full subscription history.
          </p>
        </div>
        <div className={styles.summary}>
          <span className={styles.summaryNumber}>{result.total}</span>
          <span className={styles.summaryLabel}>events</span>
        </div>
      </header>

      <Card variant="outlined" className={styles.filterCard}>
        <form method="get" action="/payments" className={styles.filterForm}>
          <Field label="Search">
            {(p) => (
              <Input
                {...p}
                name="search"
                type="search"
                placeholder="Paystack reference or member email"
                defaultValue={search}
              />
            )}
          </Field>
          <Field label="Status">
            {(p) => (
              <select
                {...p}
                name="status"
                defaultValue={activeStatus}
                className={styles.select}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Button type="submit" variant="primary" size="md">
            Filter
          </Button>
        </form>
      </Card>

      {result.items.length === 0 ? (
        <Card variant="outlined" className={styles.empty}>
          <p>
            No payment events match these filters.{' '}
            {(search || activeStatus !== 'all') && (
              <Link href="/payments" className={styles.link}>
                Clear filters
              </Link>
            )}
          </p>
        </Card>
      ) : (
        <Card variant="raised" className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">When</th>
                  <th scope="col">Reference</th>
                  <th scope="col">Member</th>
                  <th scope="col">Plan</th>
                  <th scope="col">Event</th>
                  <th scope="col">Status</th>
                  <th scope="col" className={styles.alignRight}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((e) => (
                  <tr key={e.id} className={styles.row}>
                    <td>{dateTimeFmt.format(e.receivedAt)}</td>
                    <td>
                      <code className={styles.refCell}>{shortRef(e.paystackReference)}</code>
                    </td>
                    <td>
                      {e.memberId ? (
                        <Link href={`/members/${e.memberId}`} className={styles.rowLink}>
                          {e.memberName}
                        </Link>
                      ) : (
                        e.memberName
                      )}
                      <div className={styles.subEmail}>{e.memberEmail}</div>
                    </td>
                    <td>{e.planName}</td>
                    <td>
                      <code className={styles.eventCell}>{e.paystackEvent}</code>
                    </td>
                    <td>{statusBadge(e.status)}</td>
                    <td className={styles.alignRight}>{formatNaira(e.amountKobo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {result.pageCount > 1 && (
        <nav className={styles.pager} aria-label="Pagination">
          {result.page > 1 ? (
            <Link href={pageLink(result.page - 1)} className={styles.pagerLink}>
              ← Prev
            </Link>
          ) : (
            <span className={`${styles.pagerLink} ${styles.pagerLinkDisabled}`}>← Prev</span>
          )}
          <span className={styles.pagerLabel}>
            Page {result.page} of {result.pageCount}
          </span>
          {result.page < result.pageCount ? (
            <Link href={pageLink(result.page + 1)} className={styles.pagerLink}>
              Next →
            </Link>
          ) : (
            <span className={`${styles.pagerLink} ${styles.pagerLinkDisabled}`}>Next →</span>
          )}
        </nav>
      )}
    </main>
  );
}
