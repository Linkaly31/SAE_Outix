import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { faculty as facultyTable, department as departmentTable } from "@/db/schema";
import { HierarchyPage } from "@/components/hierarchy/hierarchyPage";
import { departmentIcons, defaultIcon } from "@/lib/hierarchy-icons";
import { slugify } from "@/lib/slug";

// Always read fresh data from the database
export const dynamic = "force-dynamic";

export default async function IWIDepartmentPage({ params }: { params: Promise<{ faculte: string }>; }) {
  const { faculte } = await params;

  // No slug column: find the faculty whose name gives this slug
  const faculties = await db.select().from(facultyTable);
  const faculty = faculties.find((f) => slugify(f.name) === faculte);
  if (!faculty) notFound();

  const departments = await db
    .select()
    .from(departmentTable)
    .where(eq(departmentTable.facultyId, faculty.id))
    .orderBy(asc(departmentTable.name));

  const facultyUrl = `/facultes/${slugify(faculty.name)}`;

  return (
    <HierarchyPage
      breadcrumbItems={[
        { label: "Accueil", url: "/accueil" },
        { label: "Facultés", url: "/facultes" },
        { label: faculty.name, url: facultyUrl },
      ]}
      title="Départements"
      subtitle="Retrouvez les départements et accédez aux contenus pédagogiques."
      items={departments.map((department) => {
        const slug = slugify(department.name);
        return {
          icon: departmentIcons[slug] ?? defaultIcon,
          name: department.name,
          description: "Thèmes et chapitres",
          href: `${facultyUrl}/${slug}`,
        };
      })}
      emptyMessage="Aucun département n'est disponible pour le moment."
    />
  );
}