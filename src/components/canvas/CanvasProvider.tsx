"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CanvasDocument, CanvasBlock } from "./canvas-types";

type CanvasContextValue = {
  isOpen: boolean;
  document: CanvasDocument | null;
  canvasWidth: number;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setDocument: (doc: CanvasDocument) => void;
  appendBlock: (block: CanvasBlock) => void;
  replaceBlocks: (blocks: CanvasBlock[]) => void;
  setCanvasWidth: (width: number) => void;
};

const CanvasContext = createContext<CanvasContextValue | null>(null);

export function CanvasProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [document, setDoc] = useState<CanvasDocument | null>(null);
  const [canvasWidth, setCanvasWidth] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('canvasWidth');
      return saved ? parseInt(saved, 10) : 640;
    }
    return 640;
  });

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(v => !v), []);
  const setDocument = useCallback((doc: CanvasDocument) => setDoc(doc), []);

  const updateCanvasWidth = useCallback((width: number) => {
    setCanvasWidth(width);
    if (typeof window !== 'undefined') {
      localStorage.setItem('canvasWidth', width.toString());
    }
  }, []);

  const appendBlock = useCallback((block: CanvasBlock) => {
    setDoc(prev => (prev ? { ...prev, blocks: [...prev.blocks, block] } : { id: "untitled", blocks: [block] }));
  }, []);

  const replaceBlocks = useCallback((blocks: CanvasBlock[]) => {
    setDoc(prev => (prev ? { ...prev, blocks } : { id: "untitled", blocks }));
  }, []);

  // DOM events for programmatic control
  useEffect(() => {
    const onOpen = () => open();
    const onClose = () => close();
    const onToggle = () => toggle();
    const onSet = (e: Event) => {
      const ce = e as CustomEvent<{ doc: CanvasDocument }>;
      if (ce.detail?.doc) setDocument(ce.detail.doc);
    };
    const onAppend = (e: Event) => {
      const ce = e as CustomEvent<{ block: CanvasBlock }>;
      if (ce.detail?.block) appendBlock(ce.detail.block);
    };

    window.addEventListener("canvas:open", onOpen);
    window.addEventListener("canvas:close", onClose);
    window.addEventListener("canvas:toggle", onToggle);
    window.addEventListener("canvas:set", onSet as EventListener);
    window.addEventListener("canvas:append", onAppend as EventListener);
    return () => {
      window.removeEventListener("canvas:open", onOpen);
      window.removeEventListener("canvas:close", onClose);
      window.removeEventListener("canvas:toggle", onToggle);
      window.removeEventListener("canvas:set", onSet as EventListener);
      window.removeEventListener("canvas:append", onAppend as EventListener);
    };
  }, [open, close, toggle, setDocument, appendBlock]);

  // Global handle
  useEffect(() => {
    (window as any).canvas = { open, close, toggle, setDocument, appendBlock, replaceBlocks, setCanvasWidth: updateCanvasWidth };
    return () => { try { delete (window as any).canvas; } catch {} };
  }, [open, close, toggle, setDocument, appendBlock, replaceBlocks, updateCanvasWidth]);

  const value = useMemo(() => ({ 
    isOpen, 
    document, 
    canvasWidth,
    open, 
    close, 
    toggle, 
    setDocument, 
    appendBlock, 
    replaceBlocks,
    setCanvasWidth: updateCanvasWidth 
  }), [
    isOpen, document, canvasWidth, open, close, toggle, setDocument, appendBlock, replaceBlocks, updateCanvasWidth
  ]);

  return <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>;
}

export function useCanvas() {
  const ctx = useContext(CanvasContext);
  if (!ctx) throw new Error("useCanvas must be used within a CanvasProvider");
  return ctx;
}
