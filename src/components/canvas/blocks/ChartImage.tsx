"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8050") +
  "/api/v1/canvas";

function resolveSrc(src: string) {
  if (!src) return src;
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  if (src.startsWith("/")) return `${API_BASE}${src}`;
  return src;
}

export default function ChartImage({
  src,
  title,
  width = 960,
  height = 540,
}: {
  src: string;
  title?: string;
  width?: number;
  height?: number;
}) {
  const { data: session } = useSession();
  const [imageSrc, setImageSrc] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const finalSrc = resolveSrc(src);

  useEffect(() => {
    if (!session?.accessToken) {
      // Redirect to login if no session
      signOut({ callbackUrl: "/login", redirect: true });
      setError("Authentication required");
      return;
    }

    // If it's an external URL, use it directly
    if (finalSrc.startsWith("http://") || finalSrc.startsWith("https://")) {
      if (!finalSrc.includes(API_BASE)) {
        setImageSrc(finalSrc);
        return;
      }
    }

    // For API URLs, fetch with authentication
    const fetchImage = async () => {
      try {
        const response = await fetch(finalSrc, {
          headers: {
            "Authorization": `Bearer ${session.accessToken}`,
          },
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            // Token expired or invalid - redirect to login
            await signOut({ callbackUrl: "/login", redirect: true });
            throw new Error("Authentication failed - please log in again");
          }
          if (response.status === 403) {
            throw new Error("Access denied - insufficient permissions");
          }
          throw new Error(`Failed to load image: ${response.status}`);
        }
        
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        setImageSrc(objectUrl);
        
        // Cleanup function to revoke object URL
        return () => URL.revokeObjectURL(objectUrl);
      } catch (err) {
        setError((err as Error).message);
      }
    };

    fetchImage();
  }, [finalSrc, session?.accessToken]);

  if (error) {
    return (
      <div className="text-sm text-red-600">
        Error loading chart: {error}
      </div>
    );
  }

  if (!imageSrc) {
    return <div className="text-sm text-muted-foreground">Loading chart...</div>;
  }

  return (
    <figure className="space-y-2">
      <Image
        src={imageSrc}
        alt={title ?? "Chart"}
        width={width}
        height={height}
        className="rounded border"
        unoptimized
      />
      {title ? (
        <figcaption className="text-xs text-muted-foreground">{title}</figcaption>
      ) : null}
    </figure>
  );
}
