import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { faculty as facultyTable, department as departmentTable } from "@/db/schema";
import { ChapterList } from "@/components/hierarchy/chapterList";
import { EmptyState } from "@/components/hierarchy/emptyState";
import { HierarchyLayout } from "@/components/hierarchy/hierarchyLayout";
import { Button } from "@/components/ui/button";
import { getThemesWithChapters } from "@/lib/hierarchy-queries";
import { slugify } from "@/lib/slug";
import { AddThemeForm } from "./add-theme-form";

// Always read fresh data from the database
export const dynamic = "force-dynamic";

export default async function IWIThemePage({
  params,
  searchParams,
}: {
  params: Promise<{ faculte: string; departement: string }>;
  searchParams: Promise<{ theme?: string }>;
}) {
  const { faculte, departement } = await params;
  const { theme: openTheme } = await searchParams;

  // No slug column: match on the slugified names
  const faculties = await db.select().from(facultyTable);
  const faculty = faculties.find((f) => slugify(f.name) === faculte);
  if (!faculty) notFound();

  const departments = await db
    .select()
    .from(departmentTable)
    .where(eq(departmentTable.facultyId, faculty.id));
  const department = departments.find((d) => slugify(d.name) === departement);
  if (!department) notFound();

  const facultyUrl = `/facultes/${slugify(faculty.name)}`;
  const departmentUrl = `${facultyUrl}/${slugify(department.name)}`;

  const themes = await getThemesWithChapters(department.id);

  return (
    <HierarchyLayout
      breadcrumbItems={[
        { label: "Accueil", url: "/accueil" },
        { label: "Facultés", url: "/facultes" },
        { label: faculty.name, url: facultyUrl },
        { label: department.name, url: departmentUrl },
      ]}
      title="Thèmes"
      subtitle="Retrouvez vos thèmes et accédez directement aux chapitres."

      buttons={[
        { label: "Favoris", url: "#", variant: "discreet", icon: <Star className="size-5" /> }
      ]}
    >
      <div className="min-w-0 rounded-xl bg-white p-3 sm:p-5">
        {themes.length === 0 ? (
          <EmptyState
            compact
            message="Aucun thème n'est disponible pour le moment."
          />
        ) : (
          <div className="flex flex-col gap-4">
            {themes.map((themeItem, index) => (
              <details
                key={themeItem.id}
                open={openTheme ? themeItem.slug === openTheme : index === 0}
                className="group rounded-xl bg-[#F9F9F4] p-3 sm:p-4"
              >
                {/* Theme header: arrow + name, chapter count under the name on mobile */}
                <summary className="flex cursor-pointer list-none items-center gap-3 sm:gap-4 [&::-webkit-details-marker]:hidden">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-style-green text-style-green">
                    <ChevronRight
                      strokeWidth={3}
                      className="size-5 transition-transform group-open:rotate-90"
                    />
                  </span>

                  <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <span className="min-w-0 break-words font-body text-sm md:text-base">
                      {themeItem.name}
                    </span>

                    <span className="shrink-0 font-title text-xs font-bold sm:text-sm">
                      {themeItem.chapters.length} chapitre
                      {themeItem.chapters.length > 1 ? "s" : ""}
                    </span>
                  </span>
                </summary>

                {/* Chapters of the theme + add button (not functional yet) */}
                <div className="mt-4 flex flex-col gap-3">
                  {themeItem.chapters.length === 0 ? (
                    <p className="font-body text-sm md:text-base">
                      Aucun chapitre pour le moment.
                    </p>
                  ) : (
                    <ChapterList
                      chapters={themeItem.chapters}
                      baseUrl={`${departmentUrl}/${themeItem.slug}`}
                    />
                  )}

                  <Button variant="discreetDashed" size="lg" fullWidth className="mt-4">
                    + Ajouter un chapitre
                  </Button>
                </div>
              </details>
            ))}
          </div>
        )}

        {/* Create a new theme */}
        <AddThemeForm departmentId={department.id} departmentUrl={departmentUrl} />
      </div>
    </HierarchyLayout>
  );
}