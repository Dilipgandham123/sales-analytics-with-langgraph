"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

type Side = "right" | "left";

export function Canvas({
  open,
  onClose,
  title,
  side = "right",
  initialWidth = 720,
  minWidth = 360,
  maxWidth = 1280,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  side?: Side;
  initialWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const [width, setWidth] = React.useState(initialWidth);

  React.useEffect(() => {
    setWidth(initialWidth);
  }, [initialWidth]);

  const isRight = side === "right";

  const onDrag = React.useCallback(
    (e: MouseEvent) => {
      if (!open) return;
      if (isRight) {
        const next = Math.min(
          maxWidth,
          Math.max(minWidth, window.innerWidth - e.clientX)
        );
        setWidth(next);
      } else {
        const next = Math.min(
          maxWidth,
          Math.max(minWidth, e.clientX)
        );
        setWidth(next);
      }
    },
    [isRight, minWidth, maxWidth, open]
  );

  const stopDrag = React.useCallback(() => {
    window.removeEventListener("mousemove", onDrag);
    window.removeEventListener("mouseup", stopDrag);
  }, [onDrag]);

  const startDrag = React.useCallback(() => {
    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", stopDrag);
  }, [onDrag, stopDrag]);

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-40",
        open ? "block" : "hidden"
      )}
    >
      <div
        className="absolute inset-0 bg-black/20"
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          "absolute top-0 h-full bg-background border-l pointer-events-auto flex flex-col shadow-xl",
          className
        )}
        style={{
          width,
          [isRight ? "right" : "left"]: 0,
        }}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? "Canvas"}
      >
        <header className="h-12 px-4 flex items-center justify-between border-b">
          <div className="font-medium text-sm truncate">{title ?? "Canvas"}</div>
          <button
            onClick={onClose}
            className="h-8 w-8 inline-flex items-center justify-center rounded hover:bg-muted"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div
          className={cn(
            "absolute top-0 h-full w-1 cursor-col-resize select-none",
            isRight ? "left-[-4px]" : "right-[-4px]"
          )}
          onMouseDown={startDrag}
          aria-hidden
        />

        <div className="flex-1 min-h-0 overflow-auto">{children}</div>
      </aside>
    </div>
  );
}
