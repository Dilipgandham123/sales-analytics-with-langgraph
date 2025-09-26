"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { signOut, useSession } from "next-auth/react";
import { Plus, Trash, MessageSquare, Users, BookOpen, MoreHorizontal, User, Settings, LogOut } from "lucide-react";
import { useDeleteThread, useListThreads } from "@/lib/queries";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuAction
} from "@/components/ui/sidebar";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import ConfirmationModal from "@/components/Users/ConfirmationModal";

export default function ModernSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const currentId = sp.get("id");
  const [q, setQ] = useState("");
  const { data: session } = useSession();

  const { data: threads = [], isLoading, refetch } = useListThreads();
 console.log("Sidebar threads:", threads, "isLoading:", isLoading);
  const del = useDeleteThread();

  const handleSignOut = async () => {
    try {
      await signOut({
        redirect: true,
        callbackUrl: "/login",
      });
    } catch (error) {
      console.error("Sign out error:", error);
      // Fallback redirect if signOut fails
      window.location.href = "/login";
    }
  };

  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [threadToDelete, setThreadToDelete] = useState<any>(null);

  const filtered = useMemo(() => {
    if (!q.trim()) return threads;
    return threads.filter((t) => {
      const firstMsg = t?.values?.messages?.[0];
      const title = firstMsg
        ? Array.isArray(firstMsg.content)
          ? firstMsg.content.map((c: any) => c.text).join(" ")
          : firstMsg.content
        : "New Chat";
      return title.toLowerCase().includes(q.toLowerCase());
    });
  }, [q, threads]);

  const handleDeleteClick = (thread: any) => {
    setThreadToDelete(thread);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!threadToDelete) return;
    try {
      await del.mutateAsync(threadToDelete.thread_id);
      toast.success("Conversation deleted successfully");
      if (threadToDelete.thread_id === currentId) router.push("/");
      refetch?.();
    } catch (error) {
      console.error("Error deleting conversation:", error);
    } finally {
      setShowConfirmDeleteModal(false);
      setThreadToDelete(null);
    }
  };

  return (
    <>
      <Sidebar className="border-r border-sidebar-border bg-sidebar">
        <SidebarHeader className="border-b border-sidebar-border p-4">
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => router.push("/")}
              className="w-full justify-start gap-2 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
            >
              <Plus size={16} />
              New Chat
            </Button>

            <Button
              variant={pathname.startsWith("/users") ? "secondary" : "ghost"}
              className="flex-1 justify-start"
              onClick={() => router.push("/users")}
            >
              <Users size={16} /> Users
            </Button>

            <Button
              variant={pathname.startsWith("/knowledge-base") ? "secondary" : "ghost"}
              className="flex-1 justify-start"
              onClick={() => router.push("/knowledge-base")}
            >
              <BookOpen size={16} /> Knowledge Base
            </Button>

            <div className="relative">
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search conversations..."
                className="pl-9 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-sidebar-foreground/60"
              />
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="px-2 py-2">
          <SidebarMenu>
            {isLoading ? (
              <div className="px-3 py-6 text-center text-sm text-sidebar-foreground/60">
                Loading conversations...
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-sidebar-foreground/60">
                {q.trim() ? "No matching conversations" : "No conversations yet"}
              </div>
            ) : (
              filtered.map((thread) => {
                const firstMsg = thread?.values?.messages?.[0];
                const title = firstMsg
                  ? Array.isArray(firstMsg.content)
                    ? firstMsg.content.map((c: any) => c.text).join(" ")
                    : firstMsg.content
                  : "New Chat";

                const isActive = currentId === thread.thread_id && pathname === "/";

                return (
                  <SidebarMenuItem key={thread.thread_id}>
                    <SidebarMenuButton asChild isActive={isActive} className="group relative">
                      <Link href={`/?id=${encodeURIComponent(thread.thread_id)}`}>
                        <MessageSquare size={16} className="shrink-0" />
                        <span className="truncate" title={title}>
                          {title}
                        </span>
                      </Link>
                    </SidebarMenuButton>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <SidebarMenuAction className="opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100">
                          <MoreHorizontal size={16} />
                        </SidebarMenuAction>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="right" align="start" className="w-48">
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(thread)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash size={16} className="mr-2" />
                          Delete conversation
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                );
              })
            )}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start gap-3 h-12 px-3 hover:bg-sidebar-accent">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder-avatar.png" />
                  <AvatarFallback>
                    {session?.user?.name?.charAt(0)?.toUpperCase() || session?.user?.email?.charAt(0)?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start text-left">
                  <span className="text-sm font-medium">{session?.user?.name || "User"}</span>
                  <span className="text-xs text-sidebar-foreground/60">{session?.user?.email || "user@example.com"}</span>
                </div>
                <MoreHorizontal size={16} className="ml-auto text-sidebar-foreground/60" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuItem><User size={16} className="mr-2" /> Profile</DropdownMenuItem>
              <DropdownMenuItem><Settings size={16} className="mr-2" /> Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-red-600 focus:text-red-600">
                <LogOut size={16} className="mr-2" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>

      <ConfirmationModal
        open={showConfirmDeleteModal}
        close={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Conversation"
        description={`Are you sure you want to delete "${threadToDelete?.values?.messages?.[0]?.content || "New Chat"}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </>
  );
}
