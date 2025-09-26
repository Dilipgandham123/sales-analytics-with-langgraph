// lib/queries.ts
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ThreadSnapshotResponse, ThreadSummary } from "./api";

export function useThreads() {
  return useQuery<ThreadSummary[]>({ queryKey: ["threads"], queryFn: () => api.listThreads() });
}

export function useListThreads() {
  const query = useQuery<ThreadSummary[]>({
    queryKey: ["threads"],
    queryFn: async () => {
      const threads = await api.listThreadsusingLang();
      console.log("useThreads hook data:", threads);
      return threads;
    },
  });

  return query;
}

export function useThreadSnapshot(threadId: string, opts?: { enabled?: boolean }) {
  return useQuery<ThreadSnapshotResponse>({
    queryKey: ["thread", threadId],
    queryFn: () => api.getThreadSnapshot(threadId),
    enabled: !!threadId && (opts?.enabled ?? true),
    staleTime: 30_000,
  });
}

export function useCreateThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createThread,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["threads"] });
    },
  });
}

export function useDeleteThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteThread(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["threads"] });
    },
  });
}
