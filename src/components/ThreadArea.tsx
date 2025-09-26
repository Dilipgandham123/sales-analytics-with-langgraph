/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CopilotChat, CopilotKitCSSProperties } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";
import { SidebarTrigger } from "./ui/sidebar";
import CanvasTrigger from "@/components/canvas/CanvasTrigger";
import { useCopilotMessagesContext } from "@copilotkit/react-core";

export default function ThreadArea(props: {
  mode: "new" | "existing";
  clientThreadId?: string;
  urlThreadId?: string;
}) {
  const router = useRouter();
  const { messages } = useCopilotMessagesContext(); // 👈 get thread info
  const [redirected, setRedirected] = useState(false);
  console.log("messages",messages)
console.log("redirected",redirected)
  const hasUserMessages = (messages as any[]).some(
    (m) =>
      m.role === "user" && typeof m.content === "string" && m.content.trim()
  );

  useEffect(() => {
    if (
      props.mode === "new" &&
      props.clientThreadId &&
      !redirected &&
      messages.some((m) => m?.role === "assistant" && !!m?.content?.trim())
    ) {
      router.replace(`/?id=${props.clientThreadId}`);
      setRedirected(true);
    }
      }, [messages, props.mode, props.clientThreadId, redirected, router]);


  return (
    <div className="flex h-full flex-col flex-1">
      {/* Top bar */}
      <div className="h-12 border-b flex items-center justify-between px-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
        </div>
        <div className="flex items-center gap-2">
          <CanvasTrigger />
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex min-h-0">
        <div
          className="flex-1 min-w-0"
          style={
            {
              "--copilot-kit-primary-color": "var(--primary)",
              "--copilot-kit-contrast-color": "var(--primary-foreground)",
              "--copilot-kit-background-color": "var(--background)",
              "--copilot-kit-secondary-color": "var(--secondary)",
              "--copilot-kit-secondary-contrast-color":
                "var(--secondary-foreground)",
              "--copilot-kit-separator-color": "var(--border)",
              "--copilot-kit-muted-color": "var(--muted)",
            } as CopilotKitCSSProperties
          }
        >
          <CopilotChat
            instructions="You are a helpful assistant. Provide clear and concise responses."
            labels={{
              title: "Assistant",
              initial:
                props.mode === "new" && !hasUserMessages
                  ? '👋 Hi! I\'m your sales data assistant. I can help you filter and analyze sales data.\n\n**Try asking me:**\n- "Monthly sales trends with growth analysis"\n- "Beer sales in Krishna sorted by revenue"\n- "Sales below ₹200 MRP, show brand and bottles sold"\n- "Filter by supplier code ABC123"\n- "Show only brand name and sales value columns"\n- "Whisky sales above ₹75000 in Visakhapatnam"\n\nI\'ll automatically update the filters and columns based on your requests!'
                  : undefined,
            }}
            icons={{
              regenerateIcon: "🔄",
              copyIcon: "📋",
            }}
            className="flex flex-col flex-1 h-full"
          />
        </div>
      </div>
    </div>
  );
}
