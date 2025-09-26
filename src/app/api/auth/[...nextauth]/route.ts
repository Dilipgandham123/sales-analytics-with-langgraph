import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { authOptions } from '@/lib/authOptions';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8050';

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };