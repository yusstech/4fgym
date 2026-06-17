import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma, UserRole } from '@4fx/db';

const CredentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  // Apps that allow staff sign-in only pass requireStaff=true; the customer
  // app omits it. Either app can reject unverified emails by checking the
  // returned user out-of-band — we still gate verified-only customers below.
});

/**
 * Base Auth.js v5 config shared by gym-web (customer) and gym-admin (staff).
 *
 * The shared config rejects logins from users whose email isn't verified,
 * so neither app ever sees a half-onboarded session. Each app then layers
 * its own role gate on top — gym-admin rejects non-staff in its `signIn`
 * callback override; gym-web allows customers.
 */
export const authConfig: NextAuthConfig = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (raw) => {
        const parsed = CredentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: {
            id: true,
            email: true,
            passwordHash: true,
            role: true,
            emailVerifiedAt: true,
            memberProfile: { select: { fullName: true } },
            staffProfile: { select: { fullName: true } },
          },
        });

        if (!user?.passwordHash) return null;
        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) return null;
        if (!user.emailVerifiedAt) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.memberProfile?.fullName ?? user.staffProfile?.fullName ?? null,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        (token as unknown as Record<string, unknown>).role = (user as unknown as { role?: UserRole }).role;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        // token.sub holds the user id (set by Auth.js default jwt callback).
        // We must propagate it onto session.user.id because overriding the
        // session callback bypasses the default behavior that does this.
        session.user.id = token.sub ?? session.user.id;
        (session.user as unknown as Record<string, unknown>).role = (token as unknown as { role?: UserRole }).role;
      }
      return session;
    },
  },
};
