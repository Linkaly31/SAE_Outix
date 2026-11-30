import { ChevronRight, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/hierarchy/emptyState";
import { HierarchyLayout } from "@/components/hierarchy/hierarchyLayout";

type HierarchyItem = {
  icon: LucideIcon;
  name: string;
  description: string;
  href: string;
};

type HierarchyPageProps = {
  breadcrumbItems: { label: string; url: string }[];
  title: string;
  subtitle: string;
  items: HierarchyItem[];
  emptyMessage: string;
};

export function HierarchyPage({
  breadcrumbItems,
  title,
  subtitle,
  items,
  emptyMessage,
}: HierarchyPageProps) {
  return (
    <HierarchyLayout
      breadcrumbItems={breadcrumbItems}
      title={title}
      subtitle={subtitle}
    >
      {items.length > 0 ? (
        <ul className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2">
          {items.map(({ icon: Icon, name, description, href }) => (
            <li key={href} className="min-w-0">
              <Link href={href} className="flex h-full min-h-[300px] flex-col gap-2 rounded-xl bg-white p-5">
                <div className="mb-2 flex justify-between text-style-green">
                  <Icon className="size-12 md:size-15" />
                  <ChevronRight size={30} />
                </div>

                <div>
                  <p className="mb-4 break-words font-title text-lg font-bold md:text-xl">{name}</p>
                  <p className="break-words font-body text-sm md:text-base">{description}</p>
                </div>

                <p className="mt-auto flex items-center gap-2 font-body border-b border-current pb-0.1 w-fit text-style-green">
                  Ouvrir <ArrowRight className="size-4" />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message={emptyMessage} />
      )}
    </HierarchyLayout>
  );
}