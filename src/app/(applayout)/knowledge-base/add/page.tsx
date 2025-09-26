"use client";

import AddKnowledgeBasePage from "@/components/KnowledgeBase/addKnowledgeBase";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

export default function Page() {
  return <AddKnowledgeBasePage />;
}