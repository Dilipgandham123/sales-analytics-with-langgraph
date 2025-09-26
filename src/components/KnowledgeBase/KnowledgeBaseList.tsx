"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useRouter } from "next/navigation";
import { knowledgeBaseApi, KnowledgeBase } from "@/lib/knowledgeBase";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { FileIcon } from "lucide-react";
import Link from "next/link";

export default function KnowledgeBasePage() {
  const router = useRouter();
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const PER_PAGE = 10;
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: PER_PAGE,
  });

  const paginatedKnowledgeBases = useCallback(() => {
    const start = (pagination.page - 1) * PER_PAGE;
    return knowledgeBases.slice(start, start + PER_PAGE);
  }, [knowledgeBases, pagination.page]);

  const handleAddNew = () => {
    router.push("/knowledge-base/add");
  };

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const data = await knowledgeBaseApi.list();
        setKnowledgeBases(data);
      } catch (err) {
        console.error("Failed to load knowledge bases:", err);
        toast.error("Failed to load knowledge bases");
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="h-12 border-b flex items-center justify-between px-4 text-sm text-gray-600 bg-white">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
        </div>
      </div>
      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <div className="flex-1 overflow-auto p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Knowledge Base</h1>
            <Button onClick={handleAddNew}>+ Add New Knowledge Base</Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {paginatedKnowledgeBases().map((kb) => (
              <motion.div
                key={kb.id}
                className="relative rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col"
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Link href={`/knowledge-base/${kb.id}`} className="block">
                  <div className="flex items-center gap-3">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-blue-700">
                        {kb.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Description: {kb?.description || "N/A"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Content Count: {kb?.file_count || 0}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}