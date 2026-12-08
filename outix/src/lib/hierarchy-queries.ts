import { and, asc, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { chapter, course, courseElement, courseModule, exercise, prerequisite, question, questionGroup, theme } from "@/db/schema";

// Themes of a department, each with its chapters
export async function getThemesWithChapters(departmentId: number) {
  const themes = await db
    .select()
    .from(theme)
    .where(eq(theme.departmentId, departmentId))
    .orderBy(asc(theme.name));

  if (themes.length === 0) return [];

  const chapters = await db
    .select()
    .from(chapter)
    .where(
      inArray(
        chapter.themeId,
        themes.map((themeItem) => themeItem.id),
      ),
    )
    .orderBy(asc(chapter.name));

  return themes.map((themeItem) => ({
    ...themeItem,
    chapters: chapters.filter(
      (chapterItem) => chapterItem.themeId === themeItem.id,
    ),
  }));
}

export async function getChapters(themeId: number) {
  return db
    .select()
    .from(chapter)
    .where(eq(chapter.themeId, themeId))
    .orderBy(asc(chapter.name));
}

export async function getModules(chapterId: number) {
  return db
    .select()
    .from(courseModule)
    .where(eq(courseModule.chapterId, chapterId))
    .orderBy(asc(courseModule.name));
}

// Modules of a chapter, each with its number of courses
export async function getModulesWithCourseCount(chapterId: number) {
  const modules = await getModules(chapterId);

  if (modules.length === 0) return [];

  const counts = await db
    .select({ moduleId: course.moduleId, total: count() })
    .from(course)
    .where(
      inArray(
        course.moduleId,
        modules.map((moduleItem) => moduleItem.id),
      ),
    )
    .groupBy(course.moduleId);

  return modules.map((moduleItem) => ({
    ...moduleItem,
    courseCount:
      counts.find((countItem) => countItem.moduleId === moduleItem.id)
        ?.total ?? 0,
  }));
}

export async function getCourses(moduleId: number) {
  return db
    .select()
    .from(course)
    .where(eq(course.moduleId, moduleId))
    .orderBy(asc(course.name));
}

export async function getCourseElements(courseId: number) {
  return db
    .select()
    .from(courseElement)
    .where(eq(courseElement.courseId, courseId))
    .orderBy(asc(courseElement.id));
}

// Prerequisite modules of a module, with what is needed to build their URL
export async function getPrerequisites(moduleId: number) {
  return db
    .select({
      id: courseModule.id,
      name: courseModule.name,
      slug: courseModule.slug,
      chapterSlug: chapter.slug,
      themeSlug: theme.slug,
      departmentId: theme.departmentId,
    })
    .from(prerequisite)
    .innerJoin(
      courseModule,
      eq(prerequisite.prerequisiteModuleId, courseModule.id),
    )
    .innerJoin(chapter, eq(courseModule.chapterId, chapter.id))
    .innerJoin(theme, eq(chapter.themeId, theme.id))
    .where(eq(prerequisite.moduleId, moduleId))
    .orderBy(asc(courseModule.name));
}

// Exercises that contain at least one question of the module
export async function getModuleExercises(moduleId: number) {
  return db
    .selectDistinct({ id: exercise.id, title: exercise.title })
    .from(question)
    .innerJoin(questionGroup, eq(question.groupId, questionGroup.id))
    .innerJoin(exercise, eq(questionGroup.exerciseId, exercise.id))
    .where(eq(question.moduleId, moduleId))
    .orderBy(asc(exercise.title));
}


// Each one returns undefined if the element does not exist or is not inside the parents given in the URL
// They also return the names and slugs of the parents, for the breadcrumb
export async function getTheme(departmentId: number, themeSlug: string) {
  const [row] = await db
    .select({ id: theme.id, name: theme.name, slug: theme.slug })
    .from(theme)
    .where(
      and(eq(theme.slug, themeSlug), eq(theme.departmentId, departmentId)),
    );

  return row;
}

export async function getChapter(
  departmentId: number,
  themeSlug: string,
  chapterSlug: string,
) {
  const [row] = await db
    .select({
      id: chapter.id,
      name: chapter.name,
      slug: chapter.slug,
      themeName: theme.name,
      themeSlug: theme.slug,
    })
    .from(chapter)
    .innerJoin(theme, eq(chapter.themeId, theme.id))
    .where(
      and(
        eq(chapter.slug, chapterSlug),
        eq(theme.slug, themeSlug),
        eq(theme.departmentId, departmentId),
      ),
    );

  return row;
}

export async function getModule(
  departmentId: number,
  themeSlug: string,
  chapterSlug: string,
  moduleSlug: string,
) {
  const [row] = await db
    .select({
      id: courseModule.id,
      name: courseModule.name,
      slug: courseModule.slug,
      chapterName: chapter.name,
      chapterSlug: chapter.slug,
      themeName: theme.name,
      themeSlug: theme.slug,
    })
    .from(courseModule)
    .innerJoin(chapter, eq(courseModule.chapterId, chapter.id))
    .innerJoin(theme, eq(chapter.themeId, theme.id))
    .where(
      and(
        eq(courseModule.slug, moduleSlug),
        eq(chapter.slug, chapterSlug),
        eq(theme.slug, themeSlug),
        eq(theme.departmentId, departmentId),
      ),
    );

  return row;
}

export async function getCourse(
  departmentId: number,
  themeSlug: string,
  chapterSlug: string,
  moduleSlug: string,
  courseSlug: string,
) {
  const [row] = await db
    .select({
      id: course.id,
      name: course.name,
      slug: course.slug,
      moduleName: courseModule.name,
      moduleSlug: courseModule.slug,
      chapterName: chapter.name,
      chapterSlug: chapter.slug,
      themeName: theme.name,
      themeSlug: theme.slug,
    })
    .from(course)
    .innerJoin(courseModule, eq(course.moduleId, courseModule.id))
    .innerJoin(chapter, eq(courseModule.chapterId, chapter.id))
    .innerJoin(theme, eq(chapter.themeId, theme.id))
    .where(
      and(
        eq(course.slug, courseSlug),
        eq(courseModule.slug, moduleSlug),
        eq(chapter.slug, chapterSlug),
        eq(theme.slug, themeSlug),
        eq(theme.departmentId, departmentId),
      ),
    );

  return row;
}