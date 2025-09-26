"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession, signOut } from "next-auth/react";
import MarkdownBlock from "./MarkdownBlock";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8050") +
  "/api/v1/canvas";

function resolveUrl(url: string) {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return `${API_BASE}${url}`;
  return url;
}

export default function PythonMarkdownFromUrl({
  url,
  title,
}: {
  url: string;
  title?: string;
}) {
  const { data: session } = useSession();
  const finalUrl = resolveUrl(url);

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["python-md", finalUrl],
    queryFn: async () => {
      if (!session?.accessToken) {
        // Redirect to login if no session
        await signOut({ callbackUrl: "/login", redirect: true });
        throw new Error("Authentication required");
      }

      const res = await fetch(finalUrl, {
        headers: {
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
        throw new Error(`Failed to fetch python markdown: ${res.status}`);
      }
      const json = await res.json();
      return String(json?.content ?? "");
    },
    staleTime: 5_000,
  });

  if (isPending)
    return <div className="text-sm text-muted-foreground">Loading python output…</div>;
  if (error)
    return (
      <div className="text-sm text-red-600">
        Error: {(error as Error).message}{" "}
        <button className="underline" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    );

  return (
    <section className="space-y-2">
      {title ? <h3 className="text-sm font-semibold text-gray-700">{title}</h3> : null}
      <MarkdownBlock markdown={data ?? ""} />
    </section>
  );
}
