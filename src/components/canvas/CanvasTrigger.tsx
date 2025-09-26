"use client";

import { useCanvas } from "./CanvasProvider";
import { Button } from "@/components/ui/button";
import { PanelsTopLeft } from "lucide-react";

export default function CanvasTrigger() {
  const { toggle } = useCanvas();
  return (
    <Button variant="ghost" size="sm" onClick={toggle} className="gap-2 text-sm text-gray-700">
      <PanelsTopLeft className="h-4 w-4" /> Canvas
    </Button>
  );
}
