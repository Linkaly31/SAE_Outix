import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";

import { EmptyState } from "@/components/hierarchy/emptyState";
import { HierarchyLayout } from "@/components/hierarchy/hierarchyLayout";
import { LinkList } from "@/components/hierarchy/linkList";
import { Button } from "@/components/ui/button";
import { getDepartment, getDepartmentById } from "@/lib/hierarchy";
import { getCourses, getModule, getModuleExercises, getPrerequisites } from "@/lib/hierarchy-queries";

export default async function IWIModulePage({
  params,
}: {
  params: Promise<{
    faculte: string;
    departement: string;
    theme: string;
    chapitre: string;
    module: string;
  }>;
}) {

  const { faculte, departement, theme: themeParam, chapitre, module: moduleParam } = await params;
  const found = getDepartment(faculte, departement);
  if (!found) notFound();
  const { faculty, department } = found;
  const moduleItem = await getModule(department.id, themeParam, chapitre, moduleParam);
  if (!moduleItem) notFound();
  const departmentUrl = `/facultes/${faculty.slug}/${department.slug}`;
  const themeUrl = `${departmentUrl}/${moduleItem.themeSlug}`;
  const chapterUrl = `${themeUrl}/${moduleItem.chapterSlug}`;
  const moduleUrl = `${chapterUrl}/${moduleItem.slug}`;

  const [courses, prerequisites, exercises] = await Promise.all([
    getCourses(moduleItem.id),
    getPrerequisites(moduleItem.id),
    getModuleExercises(moduleItem.id)
]);

  // A prerequisite can be in another department : its URL is built from its own parents
  const prerequisiteItems = prerequisites.map((item) => {
    const target = getDepartmentById(item.departmentId);

    return {
      id: item.id,
      label: item.name,
      href: target
        ? `/facultes/${target.faculty.slug}/${target.department.slug}/${item.themeSlug}/${item.chapterSlug}/${item.slug}`
        : undefined,
    };
  });

  const aside = (
    <>
      {/* Create a document (not functional yet) */}
      <div className="rounded-xl bg-style-orange p-5">
        <h2 className="font-title text-xl font-bold md:text-2xl">
          Créer un document
        </h2>
        <p className="mt-1 font-body text-sm md:text-base">
          Un cours, un questionnaire, ou les deux.
        </p>

        <Button variant="orange" size="lg" fullWidth className="mt-4">
          + Nouveau document
        </Button>
      </div>

      {/* Related activities (no data yet) */}
      <div className="rounded-xl bg-white p-5">
        <h2 className="font-title text-xl font-bold md:text-2xl">
          Activités liées
        </h2>

        <div className="mt-4 flex flex-col gap-3">
          {["Vos activités", "Activités recommandées"].map((label, index) => (
            <details
              key={label}
              open={index === 0}
              className="group rounded-xl bg-[#F9F9F4] p-4"
            >
              <summary className="flex cursor-pointer list-none items-center gap-4 [&::-webkit-details-marker]:hidden">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-style-green text-style-green">
                  <ChevronRight
                    strokeWidth={3}
                    className="size-5 transition-transform group-open:rotate-90"
                  />
                </span>

                <span className="min-w-0 flex-1 break-words font-body text-sm md:text-base">
                  {label}
                </span>
              </summary>

              <p className="mt-4 font-body text-sm md:text-base">
                Aucune activité pour le moment.
              </p>
            </details>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <HierarchyLayout
      breadcrumbItems={[
        { label: "Accueil", url: "/accueil" },
        { label: "Facultés", url: "/facultes" },
        { label: faculty.name, url: `/facultes/${faculty.slug}` },
        { label: department.name, url: departmentUrl },
        { label: moduleItem.themeName, url: themeUrl },
        { label: moduleItem.chapterName, url: chapterUrl },
        { label: moduleItem.name, url: moduleUrl },
      ]}
      title={moduleItem.name}
      subtitle="Cours, prérequis et exercices de ce module."
      // Favorite button (not functional yet)
      buttons={[
        { label: "Favoris", url: "#", variant: "discreet", icon: <Star className="size-5" /> }
      ]}
      aside={aside}
    >
      <div className="flex min-w-0 flex-col gap-8">

        {/* Courses */}
        <section className="min-w-0 rounded-xl bg-white p-5 md:p-6">
          <h2 className="font-title text-xl font-bold md:text-2xl">Cours</h2>

          <div className="mt-4">
            {courses.length === 0 ? (
              <EmptyState compact message="Aucun cours pour ce module">
                <Button variant="primary" size="lg">
                  + Créer un cours
                </Button>
              </EmptyState>
            ) : (
              <>
                <LinkList
                  items={courses.map((course) => ({
                    id: course.id,
                    label: course.name,
                    href: `${moduleUrl}/${course.slug}`,
                  }))}
                />

                <div className="mt-4 flex justify-center">
                  <Button variant="primary" size="lg" fullWidth>
                    + Créer un cours
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Prerequisites */}
        <section className="min-w-0 rounded-xl bg-white p-5 md:p-6">
          <h2 className="font-title text-xl font-bold md:text-2xl">Prérequis</h2>

          <div className="mt-4">
            {prerequisiteItems.length === 0 ? (
              <EmptyState compact message="Aucun prérequis pour ce module" />
            ) : (
              <LinkList items={prerequisiteItems} />
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button variant="discreet" size="lg" fullWidth className="sm:flex-1">
              Modifier les prérequis
            </Button>
            <Button variant="discreet" size="lg" fullWidth className="sm:flex-1">
              Carte des prérequis
            </Button>
          </div>
        </section>

        {/* Exercises */}
        <section className="min-w-0 rounded-xl bg-white p-5 md:p-6">
          <h2 className="font-title text-xl font-bold md:text-2xl">Exercices</h2>

          <div className="mt-4">
            {exercises.length === 0 ? (
              <EmptyState compact message="Aucun exercice pour ce module">
                <Button variant="primary" size="lg">
                  + Créer un exercice
                </Button>
              </EmptyState>
            ) : (
              <>
                <LinkList
                  items={exercises.map((exerciseItem) => ({
                    id: exerciseItem.id,
                    label: exerciseItem.title,
                  }))}
                />

                <div className="mt-4 flex justify-center">
                  <Button variant="primary" size="lg">
                    + Créer un exercice
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </HierarchyLayout>
  );
}