import { notFound } from "next/navigation";

import { HierarchyPage } from "@/components/hierarchy/hierarchyPage";
import { getFaculty } from "@/lib/hierarchy";
import { departmentIcons, defaultIcon } from "@/lib/hierarchy-icons";

export default async function IWIDepartmentPage({ params }: { params: Promise<{ faculte: string }>; }) {
  const { faculte } = await params;
  const faculty = getFaculty(faculte);
  if (!faculty) notFound();

  const facultyUrl = `/facultes/${faculty.slug}`;

  return (
    <HierarchyPage
      breadcrumbItems={[
        { label: "Accueil", url: "/accueil" },
        { label: "Facultés", url: "/facultes" },
        { label: faculty.name, url: facultyUrl },
      ]}
      title="Départements"
      subtitle="Retrouvez les départements et accédez aux contenus pédagogiques."
      items={faculty.departments.map((department) => ({
        icon: departmentIcons[department.slug] ?? defaultIcon,
        name: department.name,
        description: "Thèmes et chapitres",
        href: `${facultyUrl}/${department.slug}`,
      }))}
      emptyMessage="Aucun département n'est disponible pour le moment."
    />
  );
}