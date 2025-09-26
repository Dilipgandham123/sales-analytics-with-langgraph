import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface GenericDialogProps {
  open: boolean;
  close: () => void;
  onSave?: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: string | number;
  primaryVal?: string;
  footer?: boolean;
}

export function GenericDialog({
  open,
  close,
  onSave,
  title,
  description,
  children,
  size,
  primaryVal,
  footer = true,
}: GenericDialogProps) {
  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        className={cn("sm:max-h-[100%] sm:max-w-[100%] min-w-[360px]")}
        aria-describedby={description ? "dialog-description" : undefined}
        style={{ width: size }}
      >
        <DialogHeader className="p-2">
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription id="dialog-description">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        {children}

        {footer && (
          <DialogFooter className="mt-[20px]">
            <Button type="button" variant="outline" onClick={close}>
              Close
            </Button>
            {onSave && (
              <Button type="submit" variant="default" onClick={onSave}>
                {primaryVal ?? "Save"}
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}