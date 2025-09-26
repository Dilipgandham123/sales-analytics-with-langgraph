"use client";

import { useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { User } from "@/types/next-auth";
import { useCreateUser, useUpdateUser } from "@/lib/userapi";

const formSchema = z.object({
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Invalid email"),
  full_name: z.string().min(1, "Full name is required"),
  // role: z.string().min(1, "Role is required"),
  is_active: z.boolean(),
  password: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface UserFormDialogProps {
  selectedUser?: Partial<User> & { id?: number };
  setSubmitHandler: (submitFn: () => Promise<void>) => void;
  onClose: () => void;
}

export function UserFormDialog({
  selectedUser,
  setSubmitHandler,
  onClose,
}: UserFormDialogProps) {
  const isEdit = !!selectedUser?.id;
  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      email: "",
      full_name: "",
      // role: "",
      is_active: true,
      password: "",
    },
  });

  const isResetDone = !!form.watch("username");

  useEffect(() => {
    if (selectedUser) {
      form.reset({
        username: selectedUser.username || "",
        email: selectedUser.email || "",
        full_name: selectedUser.full_name || "",
        // role: selectedUser.role || "user",
        is_active: selectedUser.is_active ?? true,
        password: "",
      });
    }
  }, [selectedUser]);

  const onSubmit = (values: User) => {
    if (isEdit && selectedUser?.id) {
      const { password, ...dataWithoutPassword } = values;
      updateUser(
        { id: selectedUser.id, data: dataWithoutPassword },
        {
          onSuccess: () => {
            toast.success("User updated successfully");
            onClose();
          },
          onError: () => {
            toast.error("Failed to update user");
          },
        }
      );
    } else {
      createUser(values, {
        onSuccess: () => {
          toast.success("User added successfully");
          onClose();
        },
        onError: () => {
          toast.error("Failed to add user");
        },
      });
    }
  };

  useEffect(() => {
    setSubmitHandler(() => form.handleSubmit(onSubmit));
  }, [form, setSubmitHandler]);

  if (isEdit && !isResetDone) return null;

  return (
    <Form {...form}>
      <form className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="Username" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="Email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="full_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="Full Name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        /> */}

        {!isEdit && (
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="Password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="is_active"
          render={({ field: { onChange, value, ref } }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <div className="border flex justify-between h-[40px] items-center rounded-md px-3">
                <span className="text-sm text-slate-500">
                  {value ? "Active" : "Inactive"}
                </span>
                <FormControl>
                  <Switch
                    id="is_active"
                    checked={value}
                    onCheckedChange={onChange}
                    ref={ref}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}