import { asc } from "drizzle-orm";
import { db } from "@/db";
import { faculty } from "@/db/schema";
import { slugify } from "@/lib/slug";
import { FacultyList } from "./faculty-list";

// Always read fresh data from the database
export const dynamic = "force-dynamic";

export default async function FacultesPage() {
  const rows = await db.select().from(faculty).orderBy(asc(faculty.name));

  const faculties = rows.map(({ id, name }) => ({
    id,
    name,
    slug: slugify(name),
  }));

  return <FacultyList faculties={faculties} />;
}
