"use client";

import Sidebar from "@/components/Sidebar";
import ThreadArea from "@/components/ThreadArea";
import { CanvasProvider } from "@/components/canvas/CanvasProvider";
import Canvas from "@/components/canvas/Canvas";
import { useCanvas } from "@/components/canvas/CanvasProvider";

export default function ChatShell(props: {
  mode: "new" | "existing";
  clientThreadId?: string;
  urlThreadId?: string;
}) {
  const threadId =
    props.mode === "new" ? props.clientThreadId! : props.urlThreadId!;

  return (
    <CanvasProvider>
      <ChatShellContent {...props} threadId={threadId} />
    </CanvasProvider>
  );
}

function ChatShellContent(props: {
  mode: "new" | "existing";
  clientThreadId?: string;
  urlThreadId?: string;
  threadId: string;
}) {
  const { isOpen } = useCanvas();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <div className="flex-1 flex border-l bg-white">
        <ThreadArea {...props} />
        {isOpen && <Canvas threadId={props.threadId} />}
      </div>
    </div>
  );
}
