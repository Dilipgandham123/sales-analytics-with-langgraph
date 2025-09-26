"use client";

import { SessionProvider } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CanvasProvider } from "@/components/canvas/CanvasProvider";

const queryClient = new QueryClient();

export function Providers({
  children,
  session,
}: {
  children: React.ReactNode;
  session?: any;
}) {
  return (
    <SessionProvider session={session}>
      <QueryClientProvider client={queryClient}>
        <CanvasProvider>
          {children}
        </CanvasProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}