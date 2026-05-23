import NextAuth from 'next-auth';
import { authConfig } from '@4fx/auth/config';
import { UserRole } from '@4fx/db';

/**
 * gym-web auth wraps the shared base config and adds a customer-only
 * sign-in gate: a STAFF_* user with valid credentials should not be able
 * to log into the customer site. They get the admin app instead.
 */
export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    signIn: async ({ user }) => {
      const role = (user as { role?: UserRole }).role;
      return role === UserRole.CUSTOMER;
    },
  },
});
