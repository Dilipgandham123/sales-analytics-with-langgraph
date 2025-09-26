"use client";

import { useCanvas } from "./CanvasProvider";
import type { CanvasBlock } from "./canvas-types";
import MarkdownBlock from "./blocks/MarkdownBlock";
import DataTablePaginated from "./blocks/DataTablePaginated";
import PythonMarkdownFromUrl from "./blocks/PythonMarkdownFromUrl";
import ChartImage from "./blocks/ChartImage";
import { X } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";

export default function Canvas({ threadId }: { threadId: string }) {
  const { close, document: canvasDocument, canvasWidth, setCanvasWidth } = useCanvas();
  const [isResizing, setIsResizing] = useState(false);
  const [width, setWidth] = useState(canvasWidth);
  const containerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef<number>(0);
  const startWidthRef = useRef<number>(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    startXRef.current = e.clientX;
    startWidthRef.current = width;
  }, [width]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = startXRef.current - e.clientX;
      const newWidth = Math.max(360, Math.min(1280, startWidthRef.current + deltaX));
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setCanvasWidth(width);
    };

    window.document.addEventListener("mousemove", handleMouseMove);
    window.document.addEventListener("mouseup", handleMouseUp);
    window.document.body.style.cursor = 'col-resize';
    window.document.body.style.userSelect = 'none';

    return () => {
      window.document.removeEventListener("mousemove", handleMouseMove);
      window.document.removeEventListener("mouseup", handleMouseUp);
      window.document.body.style.cursor = '';
      window.document.body.style.userSelect = '';
    };
  }, [isResizing, width, setCanvasWidth]);

  useEffect(() => {
    setWidth(canvasWidth);
  }, [canvasWidth]);

  return (
    <>
      {/* Resize handle */}
      <div 
        className="relative w-0 h-full flex items-center justify-center group"
        onMouseDown={handleMouseDown}
      >
        <div className="absolute w-1 h-full bg-border hover:bg-blue-500 cursor-col-resize transition-colors z-10" />
      </div>
      
      {/* Canvas content */}
      <div 
        ref={containerRef}
        className="flex flex-col h-full bg-background border-l"
        style={{ width: `${width}px`, minWidth: `${width}px`, maxWidth: `${width}px` }}
      >
        <header className="h-12 px-4 flex items-center justify-between border-b shrink-0">
          <div className="font-medium text-sm truncate">{canvasDocument?.title ?? "Canvas"}</div>
          <button
            onClick={close}
            className="h-8 w-8 inline-flex items-center justify-center rounded hover:bg-muted transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        
        <div className="flex-1 min-h-0 overflow-auto">
          <div className="p-4 space-y-6">
            {canvasDocument?.blocks?.map((b, idx) => (
              <BlockRenderer key={'id' in b && b.id ? b.id : idx} block={b} threadId={threadId} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function BlockRenderer({ block, threadId }: { block: CanvasBlock; threadId: string }) {
  switch (block.type) {
    case "text":
      return <MarkdownBlock markdown={block.markdown} />;
    case "table":
      return (
        <DataTablePaginated
          tableId={block.tableId}
          title={block.title}
          params={block.params}
          pageSize={20}
          threadId={threadId}
        />
      );
    case "python":
      return <PythonMarkdownFromUrl url={block.markdownUrl} title={block.title} />;
    case "chart":
      return (
        <ChartImage
          src={block.imageUrl}
          title={block.title}
          width={block.width}
          height={block.height}
        />
      );
    default:
      return null;
  }
}