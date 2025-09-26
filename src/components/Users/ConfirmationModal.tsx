"use client";
import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogAction,
} from "../ui/alert-dialog";

interface ConfirmationModalProps {
  open: boolean;
  close: () => void;
  title?: string;
  triggerText?: string;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  icon?: LucideIcon;
  iconColor?: string;
  children?: ReactNode;
}

export default function ConfirmationModal({
  open,
  close,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm = () => {},
  variant = "destructive",
  icon: Icon = AlertTriangle,
  iconColor = "text-yellow-500",
  children,
}: ConfirmationModalProps) {
  const handleConfirm = () => {
    onConfirm();
  };

  return (
    <AlertDialog open={open} onOpenChange={close}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center">
            <Icon className={`mr-2 h-5 w-5 ${iconColor}`} />
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {description}
            {children && <span className="mt-2 block">{children}</span>}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={close}>{cancelText}</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}