// app/page.tsx
"use client";

import { useRef, useMemo, Suspense } from "react";
import { v4 as uuidv4 } from "uuid";
import { useSearchParams } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CopilotKit } from "@copilotkit/react-core";
import ChatShell from "@/components/ChatShell";
import { SidebarProvider } from "@/components/ui/sidebar";

const queryClient = new QueryClient();

function PageContent() {
  const sp = useSearchParams();
  const urlThreadId = sp.get("id") ?? "";
  const newThreadIdRef = useRef<string>(uuidv4());

  const { mode, threadId } = useMemo(() => {
    if (urlThreadId) return { mode: "existing" as const, threadId: urlThreadId };
    return { mode: "new" as const, threadId: newThreadIdRef.current };
  }, [urlThreadId]);

  return (
      <CopilotKit
        key={`ck-${threadId}`}
        publicApiKey="ck_pub_ba2e590e914462f9b6955c36465e0705"
        publicLicenseKey="ck_pub_ba2e590e914462f9b6955c36465e0705"               
        runtimeUrl="/api/copilotkit"
        agent="rag-agent"
        threadId={threadId}
      >
        <ChatShell
          key={`shell-${threadId}`}          
          mode={mode}
          clientThreadId={mode === "new" ? threadId : undefined}
          urlThreadId={mode === "existing" ? threadId : undefined}
        />
      </CopilotKit>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="flex-1 animate-pulse bg-gray-100" />}>
      <PageContent />
    </Suspense>
  );
}
