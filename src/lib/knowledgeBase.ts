import { getSession, signOut } from "next-auth/react";
import { toast } from "sonner";

type KnowledgeBaseFile = {
  id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  created_at: string;
};

export type KnowledgeBase = {
  id: string;
  title: string;
  description: string;
  document_type: string;
  tags: string[];
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  file_count: number;
   files: KnowledgeBaseFile[];
};

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8005")

async function httpJson<T>(url: string, init?: RequestInit): Promise<T> {
  const session = await getSession();

  if (!session?.accessToken) {
    if (typeof window !== "undefined") {
      // await signOut({ callbackUrl: "/login", redirect: true });
    }
    throw new Error("Authentication required");
  }

  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${session.accessToken}`,
    };

    if (!(init?.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(url, {
      ...init,
      headers: {
        ...headers,
        ...(init?.headers as Record<string, string>),
      },
    });

    if (!res.ok) {
      // ... (keep your error handling here)
    }

    // ✅ handle empty body (e.g., 204)
    const text = await res.text();
    if (!text) {
      return undefined as T;
    }

    return JSON.parse(text) as T;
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



export const knowledgeBaseApi = {
  async list(params: { limit?: number; offset?: number } = {}) {
    const { limit = 50, offset = 0 } = params;
    const q = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    }).toString();
    return httpJson<KnowledgeBase[]>(`${API_BASE}/api/v1/knowledge-base/documents?${q}`);
  },

  async get(id: string) {
    return httpJson<KnowledgeBase>(
      `${API_BASE}/api/v1/knowledge-base/documents/${encodeURIComponent(id)}`
    );
  },

  async create(formData: FormData) {
    return httpJson<KnowledgeBase>(`${API_BASE}/api/v1/knowledge-base/documents`, {
      method: "POST",
      body: formData,
    });
  },

  async update(id: string, formData: FormData) {
    return httpJson<KnowledgeBase>(`${API_BASE}/api/v1/knowledge-base/documents/${id}`, {
      method: "PUT",
      body: formData,
    });
  },

  async delete(id: string) {
    return httpJson<void>(`${API_BASE}/api/v1/knowledge-base/documents/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async deleteFile(fileId: string) {
      return httpJson<void>(`${API_BASE}/api/v1/knowledge-base/files/${encodeURIComponent(fileId)}`, {
      method: "DELETE",
    });
  },
};
