import type { ReactNode } from "react";
import { FolderOpen } from "lucide-react";

type EmptyStateProps = {
  message: string;
  // Compact : for a section inside a white card (grey box, no minimum height)
  compact?: boolean;
  // Optional action displayed under the text (e.g. a "create" button)
  children?: ReactNode;
};

export function EmptyState({
  message,
  compact = false,
  children,
}: EmptyStateProps) {
  return (
    <div className={`flex min-w-0 flex-col items-center justify-center gap-4 rounded-xl px-8 text-center ${compact ? "bg-[#F9F9F4] py-10" : "min-h-[300px] bg-white py-14"}`}>
      <div className={`flex size-20 items-center justify-center rounded-full text-style-green ${compact ? "bg-white" : "bg-[#F9F9F4]"}`}>
        <FolderOpen className="size-10" />
      </div>

      <p className="font-title text-lg font-bold md:text-xl">{message}</p>

      <p className="max-w-md font-body text-sm md:text-base">
        Les contenus apparaîtront ici dès qu&apos;ils seront ajoutés.
      </p>

      {children}
    </div>
  );
}