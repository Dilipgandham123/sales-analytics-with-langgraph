import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession, signOut } from "next-auth/react";
import { User } from "@/types/next-auth";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8050";

const axiosWithAuth = async (token: string) => {
  const instance = axios.create({
    baseURL: BACKEND_API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  // Add response interceptor for better error handling
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        // Token expired or invalid - redirect to login
        if (typeof window !== 'undefined') {
          // await signOut({ callbackUrl: "/login", redirect: true });
        }
        throw new Error("Authentication failed - please log in again");
      }
      if (error.response?.status === 403) {
        throw new Error("Access denied - insufficient permissions");
      }
      if (error.response?.status === 404) {
        throw new Error("Resource not found");
      }
      throw new Error(error.response?.data?.detail || error.message || "Request failed");
    }
  );

  return instance;
};

export const useUsers = () => {
  const { data: session } = useSession();

  return useQuery<User[], Error>({
    queryKey: ["users"],
    queryFn: async () => {
      if (!session?.accessToken) {
        // Redirect to login if no session
        if (typeof window !== 'undefined') {
          // await signOut({ callbackUrl: "/login", redirect: true });
        }
        throw new Error("Authentication required - please log in");
      }
      const api = await axiosWithAuth(session.accessToken);
      const res = await api.get("/api/v1/users");
      return res.data;
    },
    enabled: !!session?.accessToken,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  return useMutation({
    mutationFn: async (data: Omit<User, "id" | "is_superuser" | "name">) => {
      if (!session?.accessToken) {
        throw new Error("Authentication required - please log in");
      }
      const api = await axiosWithAuth(session.accessToken);
      const res = await api.post("/api/v1/auth/register", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<User>;
    }) => {
      if (!session?.accessToken) {
        throw new Error("Authentication required - please log in");
      }
      const api = await axiosWithAuth(session.accessToken);
      const res = await api.put(`/api/v1/users/${id}/`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  return useMutation({
    mutationFn: async (id: number) => {
      if (!session?.accessToken) {
        throw new Error("Authentication required - please log in");
      }
      const api = await axiosWithAuth(session.accessToken);
      await api.delete(`/api/v1/users/${id}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};