import Link from "next/link";
import { ChevronRight } from "lucide-react";

type LinkListItem = {
  id: number;
  label: string;
  // Without href, the row is not clickable (e.g. exercises have no page yet)
  href?: string;
};

export function LinkList({ items }: { items: LinkListItem[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.id}>
          {item.href ? (
            <Link
              href={item.href}
              className="flex items-center justify-between gap-4 rounded-xl bg-[#F9F9F4] p-4 font-body text-sm font-bold md:text-base"
            >
              <span className="min-w-0 break-words">{item.label}</span>
              <ChevronRight className="shrink-0 text-style-green" />
            </Link>
          ) : (
            <p className="break-words rounded-xl bg-[#F9F9F4] p-4 font-body text-sm font-bold md:text-base">
              {item.label}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}