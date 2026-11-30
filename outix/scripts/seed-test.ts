import "dotenv/config";
import { inArray } from "drizzle-orm";

import { db } from "../src/db";
import {
  chapter,
  course,
  courseElement,
  courseModule,
  theme,
} from "../src/db/schema";
import { slugify } from "../src/lib/slug";

// Everything hangs under these themes, so deleting them (cascade) removes it all.
const DEPARTMENT_ID = 1; // Électronique et automatique
const THEME_NAMES = ["Électronique analogique", "Électronique numérique"];

// name + slug, ready to insert
function named(name: string) {
  return { name, slug: slugify(name) };
}

async function clear() {
  await db.delete(theme).where(inArray(theme.name, THEME_NAMES));
  console.log("Test data removed");
}

async function seed() {
  await db.transaction(async (tx) => {
    // Avoid duplicates if the script is run twice
    await tx.delete(theme).where(inArray(theme.name, THEME_NAMES));

    const [analog] = await tx
      .insert(theme)
      .values({ ...named(THEME_NAMES[0]), departmentId: DEPARTMENT_ID });
    const [digital] = await tx
      .insert(theme)
      .values({ ...named(THEME_NAMES[1]), departmentId: DEPARTMENT_ID });

    // Chapters of "Électronique analogique"
    const [diode] = await tx
      .insert(chapter)
      .values({ ...named("Diode de redressement"), themeId: analog.insertId });
    await tx
      .insert(chapter)
      .values({ ...named("Thyristor"), themeId: analog.insertId });
    await tx
      .insert(chapter)
      .values({ ...named("Transistor"), themeId: analog.insertId });

    // Chapter of "Électronique numérique"
    await tx
      .insert(chapter)
      .values({ ...named("Portes logiques"), themeId: digital.insertId });

    // Modules of "Diode de redressement"
    const [intro] = await tx
      .insert(courseModule)
      .values({ ...named("Introduction"), chapterId: diode.insertId });
    await tx
      .insert(courseModule)
      .values({ ...named("Simple alternance"), chapterId: diode.insertId });
    await tx
      .insert(courseModule)
      .values({ ...named("Double alternance"), chapterId: diode.insertId });
    await tx
      .insert(courseModule)
      .values({ ...named("Triphasé"), chapterId: diode.insertId });

    // Course of "Introduction" with two text elements
    const [introCourse] = await tx
      .insert(course)
      .values({ ...named("Introduction aux diodes"), moduleId: intro.insertId });

    await tx.insert(courseElement).values([
      {
        title: "Qu'est-ce qu'une diode ?",
        type: "text",
        content:
          "Une diode est un composant qui laisse passer le courant dans un seul sens.",
        courseId: introCourse.insertId,
        authorName: "Auteur de test",
      },
      {
        title: "Le redressement",
        type: "text",
        content:
          "Le redressement transforme une tension alternative en tension continue.",
        courseId: introCourse.insertId,
        authorName: "Auteur de test",
      },
    ]);
  });

  const base = "/facultes/sciences-de-l-ingenieur/electronique-et-automatique";
  const themePath = `${base}/${slugify(THEME_NAMES[0])}`;
  const chapterPath = `${themePath}/${slugify("Diode de redressement")}`;
  const modulePath = `${chapterPath}/${slugify("Introduction")}`;
  const coursePath = `${modulePath}/${slugify("Introduction aux diodes")}`;

  console.log("Test data created. URLs to try :");
  console.log(base);
  console.log(themePath);
  console.log(chapterPath);
  console.log(modulePath);
  console.log(coursePath);
}

async function main() {
  if (process.argv[2] === "clear") {
    await clear();
  } else {
    await seed();
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});