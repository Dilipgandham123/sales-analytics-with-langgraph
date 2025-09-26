import { signOut } from "next-auth/react";

export async function handleAuthError(error: any) {
  // Check if it's an authentication error
  if (
    error?.message?.includes("Authentication required") ||
    error?.message?.includes("Authentication failed") ||
    error?.status === 401 ||
    error?.response?.status === 401
  ) {
    // Sign out and redirect to login
    await signOut({ 
      callbackUrl: "/login",
      redirect: true 
    });
    return;
  }
  
  // For other errors, just throw them
  throw error;
}

export function isAuthError(error: any): boolean {
  return (
    error?.message?.includes("Authentication required") ||
    error?.message?.includes("Authentication failed") ||
    error?.status === 401 ||
    error?.response?.status === 401
  );
}