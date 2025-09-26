/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Message as AGMessage } from "@ag-ui/core";
import { getSession, signOut } from "next-auth/react";
import { toast } from "sonner";

export type ThreadSummary = {
  thread_id: string;
  title?: string | null;
  created_at: string;
  updated_at: string;
  message_count: number;
  values: string;
};

export type ThreadSnapshotResponse = {
  thread_id: string;
  title?: string | null;
  messages: AGMessage[];
  state: any;
};

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8050") +
  "/api/v1/canvas";

async function httpJson<T>(url: string, init?: RequestInit): Promise<T> {
  // const session = await getSession();
    const session = {
    accessToken:
      "3b07d6af1b909e2f2b51c6798dbcf5038c81b8e784d5234a47385fefd864209a",
  };

  if (!session?.accessToken) {
    // Redirect to login if no session
    if (typeof window !== "undefined") {
      // await signOut({ callbackUrl: "/login", redirect: true });
    }
    throw new Error("Authentication required");
  }

  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
        ...(init?.headers || {}),
      },
    });

    if (!res.ok) {
      if (res.status === 401) {
        if (typeof window !== "undefined") {
          // await signOut({ callbackUrl: "/login", redirect: true });
        }
        throw new Error("Authentication failed - please log in again");
      }

      if (res.status === 404) {
        if (typeof window !== "undefined") {
          window.location.href = "/";
        }
        toast.error("Could not find the thread");
        throw new Error("Could not find the thread");
      }

      if (res.status === 403) {
        throw new Error("Access denied - insufficient permissions");
      }

      if (res.status === 400) {
        toast.error("Bad request - check the request payload");
        throw new Error("Bad request - check the request payload");
      }

      if (res.status === 500) {
        toast.error("Internal server error - please try again later");
        throw new Error("Internal server error - please try again later");
      }

      if (res.status === 502 || res.status === 503 || res.status === 504) {
        toast.error("Server unavailable - please try again later");
        throw new Error("Server unavailable - please try again later");
      }

      const text = await res.text().catch(() => "");
      throw new Error(text || `HTTP ${res.status} @ ${url}`);
    }

    return res.json() as Promise<T>;
  } catch (err: any) {
    if (
      err.name === "TypeError" ||
      err.message.includes("Failed to fetch") ||
      err.message.includes("NetworkError")
    ) {
      toast.error("Network error - backend may be down, try again later");
      throw new Error("Network error - backend may be down, try again later");
    }
    throw err;
  }
}

export const api = {
async listThreadsusingLang() {
  console.log("Fetching threads from API with POST...");

  const body = {
    limit: 100,
    offset: 0,
    select: ["thread_id", "values"]
  };

  const res = await httpJson<ThreadSummary[]>(`http://127.0.0.1:2024/threads/search`, {
    method: "POST",
    body: JSON.stringify(body),
  });

  console.log("Threads response:", res);
  return res;
},
  
  async listThreads(params: { limit?: number; offset?: number } = {}) {
    const { limit = 50, offset = 0 } = params;
    const q = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    }).toString();
    return await httpJson<ThreadSummary[]>(`${API_BASE}/threads?${q}`);
  },

  getThreadSnapshot(threadId: string) {
    return httpJson<ThreadSnapshotResponse>(
      `${API_BASE}/threads/${encodeURIComponent(threadId)}`
    );
  },

  createThread(body: {
    thread_id: string;
    title?: string | null;
    messages: AGMessage[];
    state?: any;
  }) {
    return httpJson<ThreadSnapshotResponse>(`${API_BASE}/threads`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

async deleteThread(threadId: string) {
  return httpJson<void>(`http://127.0.0.1:2024/threads/${encodeURIComponent(threadId)}`, {
    method: "DELETE",
  });
},
};
