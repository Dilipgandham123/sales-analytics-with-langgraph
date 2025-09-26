"use client";

import KnowledgeBasePage from "@/components/KnowledgeBase/KnowledgeBaseList";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

export default function Page() {
  return <KnowledgeBasePage />;
}