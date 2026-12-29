import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  showName = true,
  className,
}: {
  showName?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary">
        <MapPin className="h-4.5 w-4.5" aria-hidden />
      </span>
      {showName && (
        <span className="text-base font-semibold tracking-tight text-ink">
          CivicApp
        </span>
      )}
    </span>
  );
}
