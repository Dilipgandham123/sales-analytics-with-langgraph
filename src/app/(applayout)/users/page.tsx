"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { UsersDataContent } from "@/components/Users/UserList";

const queryClient = new QueryClient();

export default function Page() {
  return <UsersDataContent />;
}