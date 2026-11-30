import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { EmptyState } from "@/components/hierarchy/emptyState";
import { HierarchyLayout } from "@/components/hierarchy/hierarchyLayout";
import { getDepartment } from "@/lib/hierarchy";
import { getChapter, getModulesWithCourseCount } from "@/lib/hierarchy-queries";

export default async function IWIChapterPage({ params } : {
  params: Promise<{
    faculte: string;
    departement: string;
    theme: string;
    chapitre: string;
}> }) {
  const { faculte, departement, theme: themeParam, chapitre } = await params;
  const found = getDepartment(faculte, departement);
  if (!found) notFound();
  const { faculty, department } = found;
  const chapterItem = await getChapter(department.id, themeParam, chapitre);
  if (!chapterItem) notFound();
  const departmentUrl = `/facultes/${faculty.slug}/${department.slug}`;
  const themeUrl = `${departmentUrl}/${chapterItem.themeSlug}`;
  const chapterUrl = `${themeUrl}/${chapterItem.slug}`;

  const modules = await getModulesWithCourseCount(chapterItem.id);

  return (
    <HierarchyLayout
      breadcrumbItems={[
        { label: "Accueil", url: "/accueil" },
        { label: "Facultés", url: "/facultes" },
        { label: faculty.name, url: `/facultes/${faculty.slug}` },
        { label: department.name, url: departmentUrl },
        { label: chapterItem.themeName, url: themeUrl },
        { label: chapterItem.name, url: chapterUrl },
      ]}
      title={chapterItem.name}
      subtitle={`${modules.length} module${modules.length > 1 ? "s" : ""} avec ses prérequis et ses exercices associés.`}
      buttons={[
        { label: "Favoris", url: "#", variant: "discreet", icon: <Star className="size-5" /> }
      ]}
    >
      {/* Modules of the chapter */}
      <section className="min-w-0 rounded-xl bg-white p-5 md:p-6">
        <h2 className="font-title text-xl font-bold md:text-2xl">
          Modules du chapitre
        </h2>
        <p className="mt-1 font-body text-sm md:text-base">
          Chaque module regroupe un cours et ses questions.
        </p>

        <div className="mt-4">
          {modules.length === 0 ? (
            <EmptyState compact message="Aucun module pour ce chapitre" />
          ) : (
            <ul className="flex flex-col gap-4">
              {modules.map((moduleItem) => (
                <li key={moduleItem.id}>
                  <Link
                    href={`${chapterUrl}/${moduleItem.slug}`}
                    className="flex items-center justify-between gap-4 rounded-xl bg-[#F9F9F4] p-4"
                  >
                    <div className="min-w-0">
                      <p className="break-words font-title text-lg font-bold md:text-xl">
                        {moduleItem.name}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {moduleItem.courseCount > 0 ? (
                          <span className="rounded-full bg-blue-100 px-3 py-1 font-title text-xs font-bold text-blue-700">
                            Cours
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-200 px-3 py-1 font-title text-xs font-bold text-gray-600">
                            Aucun cours
                          </span>
                        )}
                      </div>
                    </div>

                    <ChevronRight size={30} className="shrink-0 text-style-green" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </HierarchyLayout>
  );
}