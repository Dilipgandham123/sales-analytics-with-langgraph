"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { User } from "@/types/next-auth";
import { GenericTable } from "@/components/Users/GenericTable";
import ConfirmationModal from "@/components/Users/ConfirmationModal";
import { UserFormDialog } from "@/components/Users/addUser";
import { useDeleteUser, useUsers } from "@/lib/userapi";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { GenericDialog } from "@/components/Users/genericDialog";

export function UsersDataContent() {
  const { mutateAsync: deleteUser } = useDeleteUser();

  const { data: users = [], isLoading, error, refetch } = useUsers();
  const [selectedUser, setSelectedUser] = useState<User>();
  const [addContentSubmit, setAddContentSubmit] = useState<
    (() => Promise<void>) | null
  >(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const PER_PAGE = 10;

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    per_page: PER_PAGE,
    total_pages: 0,
  });

  const paginatedUsers = useMemo(() => {
    const start = (pagination.page - 1) * PER_PAGE;
    return users.slice(start, start + PER_PAGE);
  }, [users, pagination.page]);

  const columns: ColumnDef<User>[] = [
    { accessorKey: "full_name", header: "Full Name" },
    { accessorKey: "username", header: "Username" },
    { accessorKey: "email", header: "Email" },
    // {
    //   accessorKey: "role",
    //   header: "Role",
    //   cell: ({ row }) => {
    //     const role = row.getValue("role");
    //     return role === "admin" ? "Admin" : "User";
    //   },
    // },
    {
      accessorKey: "is_active",
      header: "Active",
      cell: ({ row }) => {
        const isActive = row.getValue("is_active") as boolean;
        return (
          <span className={isActive ? "text-green-600" : "text-red-600"}>
            <Switch checked={isActive} />
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedUser(user);
                setDialogOpen(true);
              }}
            >
              Edit
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleRequestDelete(user)}
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  const handleRequestDelete = (user: User) => {
    setUserToDelete(user);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteUser(userToDelete.id);
      toast.success("User deleted successfully");
      refetch();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    } finally {
      setShowConfirmDeleteModal(false);
      setUserToDelete(null);
    }
  };

  const handleSave = async () => {
    if (addContentSubmit) {
      await addContentSubmit();
    }
  };

  const handleClose = async () => {
    await refetch();
    setDialogOpen(false);
  };

  const handlePrevious = useCallback(() => {
    setPagination((prev) => ({
      ...prev,
      page: Math.max(1, prev.page - 1),
    }));
  }, []);

  const handleNext = useCallback(() => {
    setPagination((prev) => ({
      ...prev,
      page: Math.min(prev.total_pages, prev.page + 1),
    }));
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="h-12 border-b flex items-center justify-between px-4 text-sm text-gray-600 bg-white">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Users Data Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Manage and view user access information here.
            </p>
          </div>

          <Button
            onClick={() => {
              setSelectedUser(undefined);
              setDialogOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </div>

        <Card className="w-full">
          <CardHeader>
            <CardTitle>Users Data</CardTitle>
          </CardHeader>
          <CardContent>
            <GenericTable
              data={paginatedUsers}
              columns={columns}
              loading={isLoading}
              total={pagination.total}
              page={pagination.page}
              totalPages={pagination.total_pages}
              onPrevious={handlePrevious}
              onNext={handleNext}
            />
          </CardContent>
        </Card>

        <GenericDialog
          open={dialogOpen}
          title={selectedUser ? "Edit User" : "Add User"}
          close={() => setDialogOpen(false)}
          onSave={handleSave}
          size="700px"
        >
          <div className="px-[30px]">
            <UserFormDialog
              setSubmitHandler={setAddContentSubmit}
              selectedUser={selectedUser}
              onClose={handleClose}
            />
          </div>
        </GenericDialog>

        <ConfirmationModal
          open={showConfirmDeleteModal}
          close={() => setShowConfirmDeleteModal(false)}
          onConfirm={handleConfirmDelete}
          title="Delete User"
          description={`Are you sure you want to delete "${selectedUser?.username}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="destructive"
        />
      </div>
    </div>
  );
}