import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import * as bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { loginLimiter } from '@/lib/rate-limiter';
import { UserRole, ClearanceTier } from '@prisma/client';

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      name: 'NCPOR Institutional / Credentials',
      credentials: {
        email: { label: 'Institutional Email / ID', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = String(credentials.email).toLowerCase().trim();
        const limitCheck = loginLimiter.check(`login:${email}`);
        if (!limitCheck.allowed) {
          throw new Error(limitCheck.error || 'Too many login attempts. Please wait 60 seconds.');
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(
          String(credentials.password),
          user.passwordHash
        );

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          clearanceTier: user.clearanceTier,
          institution: user.institution,
          designation: user.designation,
          orcidId: user.orcidId,
          parichayId: user.parichayId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role as UserRole;
        token.clearanceTier = user.clearanceTier as ClearanceTier;
        token.institution = user.institution;
        token.designation = user.designation;
        token.orcidId = user.orcidId;
        token.parichayId = user.parichayId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = (token.role as UserRole) || UserRole.PUBLIC;
        session.user.clearanceTier =
          (token.clearanceTier as ClearanceTier) || ClearanceTier.TIER_1;
        session.user.institution = token.institution as string | null;
        session.user.designation = token.designation as string | null;
        session.user.orcidId = token.orcidId as string | null;
        session.user.parichayId = token.parichayId as string | null;
      }
      return session;
    },
  },
});
