"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Upload,
  X,
  FileText,
  Trash2,
  FileVideo,
  FileImage,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useRouter, useParams } from "next/navigation";
import { knowledgeBaseApi } from "@/lib/knowledgeBase";
import { ScrollArea } from "../ui/scroll-area";
import ConfirmationModal from "../Users/ConfirmationModal";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";

type KnowledgeBaseFile = {
  id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  created_at: string;
};

export default function AddKnowledgeBasePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [existingFiles, setExistingFiles] = useState<KnowledgeBaseFile[]>([]);
  const [isDeleteContentModalOpen, setIsDeleteContentModalOpen] =
    useState(false);
  const [selectedContentToDelete, setSelectedContentToDelete] =
    useState<KnowledgeBaseFile | null>(null);
  const [isDeleteRepoModalOpen, setIsDeleteRepoModalOpen] =
    useState<boolean>(false);
  const [previewFile, setPreviewFile] = useState<KnowledgeBaseFile | null>(
    null
  );
  const [isPending, setIsPending] = useState(false);
  const [isLoading, setIsLoading] = useState(!!id);

  const handlePreview = (file: KnowledgeBaseFile) => setPreviewFile(file);

  const fetchKB = async () => {
    try {
      setIsLoading(true);
      const kb = await knowledgeBaseApi.get(id);
      setFormData({
        title: kb.title || "",
        description: kb.description || "",
      });
      setExistingFiles(kb.files || []);
    } catch (err) {
      console.log("Error loading knowledge base:", err);
      toast.error("Failed to load knowledge base");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchKB();
  }, [id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const handleFileRemove = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRepoDelete = async () => {
    try {
      await knowledgeBaseApi.delete(id);
      toast.success("Repository and contents deleted.");
      setIsDeleteRepoModalOpen(false);
      router.push("/knowledge-base");
    } catch (error) {
      toast.error("Deletion failed.");
      console.log("Bulk delete error:", error);
    }
  };

  const handleContentDelete = async () => {
    if (!selectedContentToDelete?.id) {
      toast.error("No file selected to delete.");
      return;
    }

    try {
      await knowledgeBaseApi.deleteFile(selectedContentToDelete.id);
      toast.success("File deleted successfully.");
      setIsDeleteContentModalOpen(false);
      setSelectedContentToDelete(null);
      void fetchKB();
    } catch (error) {
      toast.error("Deletion failed.");
      console.log("File delete error:", error);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!id && selectedFiles.length === 0) {
      toast.error("At least one file is required");
      return;
    }

    try {
      setIsPending(true);
      const submitFormData = new FormData();
      submitFormData.append("title", formData.title.trim());
      submitFormData.append("description", formData.description.trim() || "");
      submitFormData.append("document_type", "FILE");

      selectedFiles.forEach((file) => {
        submitFormData.append("files", file, file.name);
      });

      if (id) {
        await knowledgeBaseApi.update(id, submitFormData);
        toast.success("Knowledge base updated successfully");
      } else {
        await knowledgeBaseApi.create(submitFormData);
        toast.success("Knowledge base created successfully");
      }

      router.push("/knowledge-base");
    } catch (error) {
      console.log("Error saving knowledge base:", error);
      toast.error("Failed to save knowledge base");
    } finally {
      setIsPending(false);
    }
  };

  const handleConfirmDelete = () => {
    setIsDeleteRepoModalOpen(true);
  };

  const handleBack = () => {
    router.push("/knowledge-base");
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="h-12 flex items-center justify-between px-4 text-sm text-gray-600 bg-white">
        <div className="flex items-center gap-2">
          <SidebarTrigger />
        </div>
      </div>

      <div className="flex-1 overflow-auto px-6 py-3">
        <div className="rounded-2xl">
          <div className="flex flex-row items-center justify-between pb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {id ? "Edit Knowledge Base" : "Add New Knowledge Base"}
              </h1>
              <p className="text-gray-600 mt-2">
                {id
                  ? "Update the knowledge base or add more files."
                  : "Create a new knowledge base by uploading files."}
              </p>
            </div>
            <Button onClick={handleBack} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>

          <div className="pt-3">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="title">
                        Title <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="title"
                        name="title"
                        type="text"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Enter knowledge base title"
                        required
                        disabled={isPending}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        name="description"
                        type="text"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Enter description"
                        disabled={isPending}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>
                        {id ? "Add More Files" : "Files"}{" "}
                        {!id && <span className="text-red-500">*</span>}
                      </Label>
                      <div
                        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition"
                        onClick={triggerFileInput}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const files = Array.from(e.dataTransfer.files || []);
                          setSelectedFiles((prev) => [...prev, ...files]);
                        }}
                      >
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-600">
                          Click to upload files or drag and drop
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          onChange={handleFileSelect}
                          className="hidden"
                          accept=".pdf,image/*"
                        />
                      </div>

                      {selectedFiles.length > 0 && (
                        <div className="mt-4 space-y-2">
                          <Label>New Files:</Label>
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {selectedFiles.map((file, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded border"
                              >
                                <div className="flex-1 truncate">
                                  <span className="text-sm text-gray-700">
                                    {file.name}
                                  </span>
                                  <span className="text-xs text-gray-500 ml-2">
                                    ({(file.size / 1024).toFixed(1)} KB)
                                  </span>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleFileRemove(index)}
                                  disabled={isPending}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-4 float-end pt-4">
                      <Button type="submit" disabled={isPending}>
                        {isPending
                          ? id
                            ? "Updating..."
                            : "Creating..."
                          : id
                          ? "Update Knowledge Base"
                          : "Create Knowledge Base"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleBack}
                        disabled={isPending}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="px-[25px]">
                  <CardHeader className="mb-[15px] flex justify-between p-0">
                    <div>
                      <CardTitle className="text-xl font-semibold text-gray-800">
                        Contents
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-500">
                        Manage your uploaded contents here.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div className="h-80 overflow-y-auto">
                      {existingFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between py-3 border-b border-gray-200 hover:bg-gray-100 px-2 transition-colors duration-200"
                        >
                          <div className="flex items-center min-w-0 flex-1">
                            <div className="mr-3">
                              <div>
                                {file.mime_type.includes("video") ? (
                                  <FileVideo className="h-5 w-5 text-blue-500" />
                                ) : file.mime_type.includes("pdf") ? (
                                  <FileText className="h-5 w-5 text-red-400" />
                                ) : file.mime_type.includes("image") ? (
                                  <FileImage className="h-5 w-5 text-green-400" />
                                ) : (
                                  <FileText className="h-5 w-5 text-gray-500" />
                                )}
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {file.filename}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {file.mime_type}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                            <Button
                              variant="ghost"
                              type="button"
                              size="icon"
                              onClick={() => handlePreview(file)}
                              className="p-1.5 rounded-md text-green-600 hover:bg-green-50 transition-colors"
                              title="Preview file"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedContentToDelete(file);
                                setIsDeleteContentModalOpen(true);
                              }}
                              className="p-1.5 rounded-md text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete file"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {id && id !== "auto" && (
            <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-lg font-medium">Delete this repository</h3>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    Once you delete a repository, there is no going back. Please
                    be certain.
                  </div>
                  <Button
                    onClick={handleConfirmDelete}
                    className="flex items-center gap-2"
                    variant="delete"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete this repository
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewFile?.filename}</DialogTitle>
          </DialogHeader>
          <div className="mt-4 h-[500px] max-h-[60vh] overflow-auto">
            {previewFile &&
              (() => {
                const url =
                  previewFile.mime_type ??
                  (previewFile.mime_type
                    ? URL.createObjectURL(previewFile.mime_type)
                    : "");

                if (previewFile.mime_type.startsWith("image/")) {
                  return (
                    <img
                      src={url}
                      alt={previewFile.filename}
                      className="mx-auto max-h-[60vh] w-auto rounded border object-contain"
                    />
                  );
                }

                if (previewFile.mime_type.startsWith("video/")) {
                  return (
                    <video
                      src={url}
                      controls
                      className="mx-auto max-h-[60vh] w-full rounded border object-contain"
                    />
                  );
                }

                if (previewFile.mime_type.startsWith("audio/")) {
                  return <audio src={url} controls className="mt-4 w-full" />;
                }

                return (
                  <iframe
                    src={url}
                    className="h-[60vh] w-full rounded border"
                    title={previewFile.filename}
                  />
                );
              })()}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        triggerText="Delete Item"
        title="Confirm Deletion"
        close={() => setIsDeleteRepoModalOpen(false)}
        description={
          <>
            Are you sure you want to delete{" "}
            <span className="font-bold text-red-500">{formData?.title}</span>?
          </>
        }
        confirmText="Yes, Delete"
        cancelText="No, Cancel"
        onConfirm={handleRepoDelete}
        open={isDeleteRepoModalOpen}
      >
        <span className="block text-sm text-gray-600">
          This action will delete the item permanently.
        </span>
      </ConfirmationModal>

      <ConfirmationModal
        triggerText="Delete Content"
        title="Confirm Content Deletion"
        close={() => {
          setIsDeleteContentModalOpen(false);
          setSelectedContentToDelete(null);
        }}
        description={
          <>
            Are you sure you want to delete{" "}
            <span className="font-bold text-red-500">
              {selectedContentToDelete?.filename}
            </span>
            ?
          </>
        }
        confirmText="Yes, Delete"
        cancelText="No, Cancel"
        onConfirm={handleContentDelete}
        open={isDeleteContentModalOpen}
      >
        <span className="block text-sm text-gray-600">
          This will permanently remove the selected file.
        </span>
      </ConfirmationModal>
    </div>
  );
}