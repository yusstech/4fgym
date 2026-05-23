import { UserRole } from '@4fx/db';

export type AppRole = `${UserRole}`;

const STAFF_ROLES: ReadonlySet<UserRole> = new Set([
  UserRole.STAFF_ADMIN,
  UserRole.STAFF_TRAINER,
  UserRole.STAFF_RECEPTION,
]);

export function isCustomer(role: UserRole | null | undefined): boolean {
  return role === UserRole.CUSTOMER;
}

export function isStaff(role: UserRole | null | undefined): boolean {
  return role != null && STAFF_ROLES.has(role);
}

export function canAccess(actual: UserRole | null | undefined, required: UserRole[]): boolean {
  return actual != null && required.includes(actual);
}

export function requireRole(actual: UserRole | null | undefined, required: UserRole[]): void {
  if (!canAccess(actual, required)) {
    throw new Error(
      `Forbidden: role ${actual ?? 'anonymous'} cannot access (requires ${required.join('|')})`,
    );
  }
}
