import type { ComponentProps, ReactNode } from "react";

import { Header } from "@/components/headers/header";
import { NavInfo } from "@/components/nav-info/navInfo";
import { StackingContainer } from "@/components/ui/stackingContainer";
import { Button } from "@/components/ui/button";
import { Star, X } from "lucide-react";

type HierarchyLayoutProps = {
  breadcrumbItems: { label: string; url: string }[];
  title: string;
  subtitle: string;
  // Buttons of the green banner (same format as in NavInfo)
  buttons?: ComponentProps<typeof NavInfo>["buttons"];
  // Replaces the favorites card in the right column (the contribution button stays)
  aside?: ReactNode;
  children: ReactNode;
};

// Temporary data for favorite sections
const favoriteSections = [
  { hierarchy: "Département", element: "Electronique et automatique" },
  { hierarchy: "Chapitre", element: "Diode de redressement Thyristor" },
];

export function HierarchyLayout({
  breadcrumbItems,
  title,
  subtitle,
  buttons,
  aside,
  children,
}: HierarchyLayoutProps) {
  return (
    <main className="min-h-screen bg-[#F9F9F4]">
      <Header />
      <NavInfo
        breadcrumbItems={breadcrumbItems}
        title={title}
        subtitle={subtitle}
        buttons={buttons}
      />
      <StackingContainer>
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-8 px-8 pb-10 lg:grid-cols-[2fr_1fr]">

          {/* Main content of the page (a single element) */}
          {children}

          {/* Right column: favorites (or custom content) + contribution button */}
          <div className="flex min-w-0 flex-col gap-10">
            {aside ?? (
              <div className="rounded-xl bg-white p-5">
                <div className="mb-4 flex flex-wrap items-center gap-4">
                  <Star className="size-8 text-yellow-500 md:size-10" />
                  <p className="font-title text-xl font-bold md:text-2xl">Vos favoris</p>
                </div>

                <p className="font-body text-sm md:text-base">Retrouvez rapidement vos contenus enregistrés.</p>

                <ul className="mt-4 flex flex-col gap-3">
                  {favoriteSections.map((item) => (
                    <li
                      key={item.hierarchy}
                      className="flex flex-col gap-2 rounded-lg bg-[#F9F9F4] p-4"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-title text-lg font-bold md:text-xl">{item.hierarchy}</p>
                        <X className="size-5 shrink-0 text-style-green" />
                      </div>

                      <p className="break-words font-body text-sm md:text-base">{item.element}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button variant="accent" fullWidth>
              Vous souhaitez contribuer ?
            </Button>
          </div>
        </div>
      </StackingContainer>
    </main>
  );
}