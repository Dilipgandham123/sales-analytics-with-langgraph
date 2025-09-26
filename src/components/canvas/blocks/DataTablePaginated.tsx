"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ApiRow = Record<string, unknown>;

type EnhancedTableApiResponse = {
  columns: string[];
  data: ApiRow[];
  total_count?: number;
  next_cursor?: string | null;
  prev_cursor?: string | null;
  has_next: boolean;
  has_prev: boolean;
  sort_column?: string | null;
  sort_direction?: "ASC" | "DESC" | null;
};

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8050") +
  "/api/v1/canvas";

export default function DataTablePaginated({
  tableId,
  title,
  params,
  pageSize = 20,
  threadId,
}: {
  tableId: string;
  title?: string;
  params?: Record<string, unknown>;
  pageSize?: number;
  threadId: string;
}) {
  const { data: session } = useSession();
  const [cursor, setCursor] = useState<string | null>(null);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  const sortColumn =
    (params?.["sort_column"] as string | undefined) ||
    (params?.["cursor_column"] as string | undefined);
  const sortDirection =
    (params?.["sort_direction"] as "ASC" | "DESC" | undefined) || "ASC";

  const { data, error, isPending, isPlaceholderData, refetch } = useQuery({
    queryKey: [
      "canvas-table",
      tableId,
      threadId,
      cursor,
      direction,
      pageSize,
      sortColumn,
      sortDirection,
      params ?? null,
    ],
    queryFn: async (): Promise<EnhancedTableApiResponse> => {
      if (!session?.accessToken) {
        // Redirect to login if no session
        await signOut({ callbackUrl: "/login", redirect: true });
        throw new Error("Authentication required");
      }

      const usp = new URLSearchParams();
      usp.set("thread_id", threadId);
      usp.set("limit", String(pageSize));
      usp.set("direction", direction);
      if (cursor) usp.set("cursor", cursor);
      if (sortColumn) usp.set("sort_column", sortColumn);
      if (sortDirection) usp.set("sort_direction", sortDirection);

      // NOTE: FastAPI router defines path as /api/tables/{table_id}/data
      const url = `${API_BASE}/tables/${encodeURIComponent(
        tableId
      )}/data?${usp.toString()}`;

      const res = await fetch(url, {
        method: "GET",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.accessToken}`,
        },
      });
      if (!res.ok) {
        if (res.status === 401) {
          // Token expired or invalid - redirect to login
          await signOut({ callbackUrl: "/login", redirect: true });
          throw new Error("Authentication failed - please log in again");
        }
        if (res.status === 403) {
          throw new Error("Access denied - insufficient permissions");
        }
        throw new Error(await res.text());
      }
      return res.json();
    },
    placeholderData: keepPreviousData,
    staleTime: 5_000,
  });

  const columns = data?.columns ?? [];
  const rows = data?.data ?? [];

  const fmt = (v: unknown) =>
    v == null ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v);

  const goNext = () => {
    if (!data?.has_next || !data?.next_cursor) return;
    setDirection("next");
    setCursor(data.next_cursor);
  };

  const goPrev = () => {
    if (!data?.has_prev || !data?.prev_cursor) return;
    setDirection("prev");
    setCursor(data.prev_cursor);
  };

  return (
    <section className="space-y-3">
      {title ? <h3 className="text-sm font-semibold text-gray-700">{title}</h3> : null}

      {error ? (
        <div className="text-sm text-red-600">
          {(error as Error).message}{" "}
          <Button variant="link" className="p-0 h-auto" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : rows.length === 0 && !isPending ? (
        <div className="text-sm text-muted-foreground">No rows.</div>
      ) : (
        <>
          <div className="rounded border overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((c) => (
                    <TableHead key={c} className="whitespace-nowrap">
                      {c}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow key={i}>
                    {columns.map((c) => (
                      <TableCell key={c} className="whitespace-nowrap">
                        {fmt((row as any)[c])}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="text-xs text-muted-foreground">
              {isPending || isPlaceholderData ? "Loading…" : null}{" "}
              {typeof data?.total_count === "number"
                ? `Total: ${data.total_count}`
                : null}
              {data?.sort_column
                ? ` • Sorted by ${data.sort_column} ${data.sort_direction ?? ""}`
                : null}
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={goPrev}
                disabled={!data?.has_prev || isPending}
              >
                Previous
              </Button>
              <Button
                variant="default"
                onClick={goNext}
                disabled={!data?.has_next || isPending}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
