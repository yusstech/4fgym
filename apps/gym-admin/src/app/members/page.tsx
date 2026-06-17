import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Button, Card, Field, Input } from '@4fx/ui';
import { listMembers, type MemberStatusFilter } from '@/server/members/list';
import styles from './members.module.css';

export const metadata: Metadata = { title: 'Members · 4FX Admin' };

const STATUS_OPTIONS: { value: MemberStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'none', label: 'No subscription' },
];

const LAGOS_TZ = 'Africa/Lagos';
const dateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: LAGOS_TZ,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

function formatDate(d: Date | null): string {
  return d ? dateFmt.format(d) : '—';
}

function statusBadge(status: 'active' | 'expired' | 'none') {
  if (status === 'active') return <Badge tone="success">Active</Badge>;
  if (status === 'expired') return <Badge tone="warning">Expired</Badge>;
  return <Badge tone="neutral">No sub</Badge>;
}

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const result = await listMembers({
    status: sp.status ?? 'all',
    search: sp.search ?? '',
    page: sp.page ?? '1',
    pageSize: 20,
  });

  const activeStatus = (sp.status as MemberStatusFilter) || 'all';
  const search = sp.search ?? '';

  function pageLink(page: number): string {
    const params = new URLSearchParams();
    if (activeStatus !== 'all') params.set('status', activeStatus);
    if (search) params.set('search', search);
    if (page !== 1) params.set('page', String(page));
    const qs = params.toString();
    return qs ? `/members?${qs}` : '/members';
  }

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin</span>
          <h1 className={styles.title}>Members</h1>
          <p className={styles.lede}>
            All verified customer accounts. Click a row for full history.
          </p>
        </div>
        <div className={styles.summary}>
          <span className={styles.summaryNumber}>{result.total}</span>
          <span className={styles.summaryLabel}>matching</span>
        </div>
      </header>

      <Card variant="outlined" className={styles.filterCard}>
        <form method="get" action="/members" className={styles.filterForm}>
          <Field label="Search">
            {(p) => (
              <Input
                {...p}
                name="search"
                type="search"
                placeholder="Name, email, or phone"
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
            No members match these filters.{' '}
            {(search || activeStatus !== 'all') && (
              <Link href="/members" className={styles.link}>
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
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Status</th>
                  <th scope="col">Renews / expired</th>
                  <th scope="col">Last check-in</th>
                  <th scope="col">Signed up</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((m) => (
                  <tr key={m.id} className={styles.row}>
                    <td>
                      <Link href={`/members/${m.id}`} className={styles.rowLink}>
                        {m.fullName}
                      </Link>
                    </td>
                    <td>{m.email}</td>
                    <td>{statusBadge(m.subscriptionStatus)}</td>
                    <td>{formatDate(m.subscriptionExpiresAt)}</td>
                    <td>{formatDate(m.lastCheckInAt)}</td>
                    <td>{formatDate(m.signedUpAt)}</td>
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
