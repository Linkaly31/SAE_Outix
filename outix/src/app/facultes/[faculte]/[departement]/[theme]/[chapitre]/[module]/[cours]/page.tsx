import { notFound } from "next/navigation";

import { Header } from "@/components/headers/header";
import { NavInfo } from "@/components/nav-info/navInfo";
import { StackingContainer } from "@/components/ui/stackingContainer";
import { getDepartment } from "@/lib/hierarchy";
import { getCourse, getCourseElements } from "@/lib/hierarchy-queries";
import { Star } from "lucide-react";

export default async function IWICourseContentPage({ params }: {
  params: Promise<{
    faculte: string;
    departement: string;
    theme: string;
    chapitre: string;
    module: string;
    cours: string;
  }>;
}) {
  const { faculte, departement, theme: themeParam, chapitre, module: moduleParam, cours } = await params;
  const found = getDepartment(faculte, departement);
  if (!found) notFound();
  const { faculty, department } = found;

  // Checks the whole chain: department > theme > chapter > module > course
  const course = await getCourse(
    department.id,
    themeParam,
    chapitre,
    moduleParam,
    cours,
  );
  if (!course) notFound();

  const departmentUrl = `/facultes/${faculty.slug}/${department.slug}`;
  const themeUrl = `${departmentUrl}/${course.themeSlug}`;
  const chapterUrl = `${themeUrl}/${course.chapterSlug}`;
  const moduleUrl = `${chapterUrl}/${course.moduleSlug}`;
  const courseUrl = `${moduleUrl}/${course.slug}`;

  const elements = await getCourseElements(course.id);

  return (
    <main className="min-h-screen bg-[#F9F9F4]">
      <Header />
      <NavInfo
        breadcrumbItems={[
          { label: "Accueil", url: "/accueil" },
          { label: "Facultés", url: "/facultes" },
          { label: faculty.name, url: `/facultes/${faculty.slug}` },
          { label: department.name, url: departmentUrl },
          { label: course.themeName, url: themeUrl },
          { label: course.chapterName, url: chapterUrl },
          { label: course.moduleName, url: moduleUrl },
          { label: course.name, url: courseUrl },
        ]}
        title={course.name}
        subtitle="Contenu du cours."

        buttons={[
          { label: "Favoris", url: "#", variant: "discreet", icon: <Star className="size-5" /> }
        ]}
      />
      <StackingContainer>
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-8 pb-10">
          {elements.length === 0 ? (
            <div className="rounded-xl bg-white p-5">
              <p className="font-body text-sm md:text-base">
                Ce cours ne contient aucun élément pour le moment.
              </p>
            </div>
          ) : (
            elements.map((element) => (
              <article key={element.id} className="rounded-xl bg-white p-5">
                {element.title && (
                  <h2 className="mb-2 font-title text-lg font-bold md:text-xl">
                    {element.title}
                  </h2>
                )}

                {element.type === "text" && (
                  <p className="whitespace-pre-line font-body text-sm md:text-base">
                    {element.content}
                  </p>
                )}

                {element.type === "image" && element.content && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={element.content}
                    alt={element.description ?? element.title ?? ""}
                    className="max-w-full"
                  />
                )}

                <p className="mt-3 font-body text-xs md:text-sm">
                  Par {element.authorName}
                </p>
              </article>
            ))
          )}
        </div>
      </StackingContainer>
    </main>
  );
}