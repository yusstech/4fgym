import { describe, it, expect } from 'vitest';
import { ListMembersInputSchema, MemberStatusFilter } from './list';

describe('MemberStatusFilter', () => {
  it.each(['all', 'active', 'expired', 'none'] as const)('accepts %s', (s) => {
    expect(MemberStatusFilter.safeParse(s).success).toBe(true);
  });

  it('rejects unknown status', () => {
    expect(MemberStatusFilter.safeParse('cancelled').success).toBe(false);
  });
});

describe('ListMembersInputSchema', () => {
  it('applies defaults when given an empty object', () => {
    const r = ListMembersInputSchema.parse({});
    expect(r.status).toBe('all');
    expect(r.page).toBe(1);
    expect(r.pageSize).toBe(20);
    expect(r.search).toBeUndefined();
  });

  it('coerces numeric strings for page and pageSize', () => {
    const r = ListMembersInputSchema.parse({ page: '3', pageSize: '50' });
    expect(r.page).toBe(3);
    expect(r.pageSize).toBe(50);
  });

  it('trims search whitespace', () => {
    const r = ListMembersInputSchema.parse({ search: '  yusuf  ' });
    expect(r.search).toBe('yusuf');
  });

  it('rejects page < 1', () => {
    expect(ListMembersInputSchema.safeParse({ page: '0' }).success).toBe(false);
  });

  it('caps pageSize at 100', () => {
    expect(ListMembersInputSchema.safeParse({ pageSize: '500' }).success).toBe(false);
  });

  it('rejects search longer than 120 chars', () => {
    const long = 'a'.repeat(121);
    expect(ListMembersInputSchema.safeParse({ search: long }).success).toBe(false);
  });

  it('accepts a fully populated input', () => {
    const r = ListMembersInputSchema.parse({
      status: 'active',
      search: 'yusuf@example.com',
      page: '2',
      pageSize: '10',
    });
    expect(r).toEqual({
      status: 'active',
      search: 'yusuf@example.com',
      page: 2,
      pageSize: 10,
    });
  });
});
