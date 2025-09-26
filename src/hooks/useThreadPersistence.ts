/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef } from "react";
import {
  useCopilotChat,
  useCopilotMessagesContext,
  useCoAgent,
} from "@copilotkit/react-core";
import {
  aguiToGQL,
  gqlToAGUI,
  Message as GQLMessage,
} from "@copilotkit/runtime-client-gql";
import type { Message as AGMessage } from "@ag-ui/core";
import { useCreateThread, useThreadSnapshot } from "@/lib/queries";
import { useCanvas } from "@/components/canvas/CanvasProvider";
import type { CanvasDocument } from "@/components/canvas/canvas-types";
import { useRouter } from "next/navigation";

type Opts = {
  mode: "new" | "existing";
  clientThreadId?: string;
  urlThreadId?: string;
  onFirstPersist?: (threadId: string) => void;
};

const INITIAL_CANVAS: CanvasDocument = {
  id: "canvas-initial",
  title: "Canvas",
  blocks: [],
  metadata: {},
};

export function useThreadPersistence({
  mode,
  clientThreadId,
  urlThreadId,
  onFirstPersist,
}: Opts) {
  const { messages, setMessages } = useCopilotMessagesContext();
  const router = useRouter();
  // const createThread = useCreateThread();
  const { setDocument } = useCanvas();

  const { state: agentState } = useCoAgent<CanvasDocument>({
    name: "rag-agent",
    initialState: INITIAL_CANVAS,
  });
console.log("agentState",agentState)
  const createdRef = useRef(false);
  const lastHydratedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!agentState) return;
    if (!agentState.blocks) return;
    setDocument({
      id: agentState.id ?? "canvas",
      title: agentState.title,
      blocks: agentState.blocks,
      metadata: agentState.metadata,
    });
  }, [agentState, setDocument]);

  const currentExistingId = mode === "existing" ? urlThreadId ?? "" : "";
  // const { data: snapshot } = useThreadSnapshot(currentExistingId, {
  //   enabled: mode === "existing" && !!currentExistingId,
  // });

  useEffect(() => {
    if (agentState?.blocks?.length > 0) {
      const threadId = urlThreadId ?? clientThreadId;
      if (threadId) {
        router.replace(`/?id=${encodeURIComponent(threadId)}`);
      }
    }
  }, [agentState, clientThreadId, urlThreadId, router]);

  // useEffect(() => {
  //   if (mode !== "existing") return;

  //   if (lastHydratedIdRef.current !== currentExistingId) {
  //     // setMessages([]);
  //     lastHydratedIdRef.current = currentExistingId;
  //   }

  //   if (!snapshot) return;

  //   const sanitizedMsgs: AGMessage[] = (snapshot.messages as AGMessage[]).map(
  //     (m: any) => ({
  //       ...m,
  //       role: m.role === "system" ? "assistant" : m.role,
  //     })
  //   );

  //   const gqlMsgs: GQLMessage[] = aguiToGQL(sanitizedMsgs);

  //   setMessages(gqlMsgs);

  //   if (snapshot.state) {
  //     setDocument(snapshot.state as CanvasDocument);
  //   }
  // }, [mode, currentExistingId, snapshot, setMessages]);

  useEffect(() => {
    if (mode !== "new") return;
    if (!clientThreadId) return;
    if (createdRef.current) return;

    const hasUserMsg = (messages as any[]).some(
      (m) =>
        m?.role === "user" && typeof m?.content === "string" && m.content.trim()
    );
    if (!hasUserMsg) return;

    (async () => {
      try {
        createdRef.current = true;
        const agMsgs: AGMessage[] = gqlToAGUI(messages).map((m: any) => ({
          ...m,
          role: m.role === "system" ? "assistant" : m.role,
        }));

        // await createThread.mutateAsync({
        //   thread_id: clientThreadId,
        //   title: deriveTitle(messages as any[]),
        //   messages: agMsgs,
        //   state: agentState || null,
        // });
        lastHydratedIdRef.current = clientThreadId;
        onFirstPersist?.(clientThreadId);
      } catch (e) {
        createdRef.current = false;
        console.error("createThread failed:", e);
      }
    })();
  }, [mode, clientThreadId, messages, 
    // createThread, 
    onFirstPersist]);
}

function deriveTitle(
  msgs: { role?: string; content?: unknown }[]
): string | null {
  const firstUser = msgs.find(
    (m) => m.role === "user" && typeof m.content === "string"
  ) as { content: string } | undefined;
  if (!firstUser) return null;
  let t = firstUser.content.trim();
  const prefixes = [
    "Please act as an efficient, competent, conscientious, and industrious professional assistant.",
    "Help me",
  ];
  for (const p of prefixes) {
    if (t.startsWith(p)) {
      t = t.slice(p.length).trim();
      break;
    }
  }
  return t ? t.slice(0, 100) : null;
}