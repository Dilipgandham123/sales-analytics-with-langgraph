import NextAuth from "next-auth";
import { DefaultSession, DefaultUser } from "next-auth";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user?: DefaultSession["user"] & {
      id?: string;
    };
  }

  interface User extends DefaultUser {
    accessToken?: string;
    id?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    id?: string;
  }
}

export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  // role: string;
  is_active: boolean;
  password: string;
  is_superuser: boolean;
}


export interface KnowledgeBase {
  id: string;
  title: string;
  description: string;
  document_type: string;
  tags: string[];
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  file_count: number;
}