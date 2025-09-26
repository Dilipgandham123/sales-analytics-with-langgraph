import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import AuthWrapper from "@/components/auth-wrapper";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // <AuthWrapper>
      <SidebarProvider>
        <div className="flex h-screen w-screen overflow-hidden">
          <Suspense fallback={<div className="w-64 bg-gray-100 animate-pulse" />}>
            <Sidebar />
          </Suspense>
          <div className="flex-1 flex flex-col overflow-hidden">
            {children}
          </div>
        </div>
      </SidebarProvider>
    // </AuthWrapper>
  );
}
