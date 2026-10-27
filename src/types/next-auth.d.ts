import { DefaultSession } from 'next-auth';
import { UserRole, ClearanceTier } from '@prisma/client';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      clearanceTier: ClearanceTier;
      institution?: string | null;
      designation?: string | null;
      orcidId?: string | null;
      parichayId?: string | null;
    } & DefaultSession['user'];
  }

  interface User {
    id?: string;
    role?: UserRole;
    clearanceTier?: ClearanceTier;
    institution?: string | null;
    designation?: string | null;
    orcidId?: string | null;
    parichayId?: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: UserRole;
    clearanceTier?: ClearanceTier;
    institution?: string | null;
    designation?: string | null;
    orcidId?: string | null;
    parichayId?: string | null;
  }
}
