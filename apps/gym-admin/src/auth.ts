import NextAuth from 'next-auth';
import { authConfig } from '@4fx/auth/config';
import { isStaff } from '@4fx/auth/roles';
import type { UserRole } from '@4fx/db';

/**
 * gym-admin auth: only STAFF_* roles allowed. A CUSTOMER who somehow tries
 * to sign in here is rejected — they belong on the customer site.
 */
export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    signIn: async ({ user }) => {
      const role = (user as unknown as { role?: UserRole }).role;
      return isStaff(role);
    },
  },
});
