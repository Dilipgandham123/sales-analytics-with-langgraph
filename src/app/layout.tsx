import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";
import "@copilotkit/react-ui/styles.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Sales Data Dashboard",
  description: "AI-powered sales data analysis dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased h-screen w-screen overflow-hidden bg-gray-50">
        <Providers>
          <Toaster richColors position="top-center" />
          {children}
        </Providers>
      </body>
    </html>
  );
}
