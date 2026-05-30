import NextAuth from "next-auth";
import { authOptions } from '@/app/lib/nextAuth';

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
