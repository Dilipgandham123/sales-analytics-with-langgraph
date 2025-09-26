export type CanvasBlock =
  | { type: "text"; id?: string; markdown: string }
  | {
      type: "table";
      id: string;
      title?: string;
      tableId: string;
      params?: Record<string, unknown>;
    }
  | { type: "python"; id: string; title?: string; markdownUrl: string }
  | { type: "chart"; id: string; title?: string; imageUrl: string; width?: number; height?: number };

export interface CanvasDocument {
  id: string;
  title?: string;
  blocks: CanvasBlock[];
  metadata?: Record<string, any>;
}
