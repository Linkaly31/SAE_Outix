import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { faculty, department } from "../src/db/schema";

// Source: Wikiversité faculty pages (fr.wikiversity.org/wiki/Faculté:...)
const DATA: Record<string, string[]> = {
  "Astronomie": [
    "Astronomie galactique",
    "Astrochimie",
    "Astrophysique",
    "Cosmologie",
    "Exobiologie",
    "Astronautique",
  ],
  "Chimie": [
    "Principes de base de la chimie",
    "Chimie physique",
    "Chimie analytique",
    "Chimie organique",
    "Chimie inorganique",
    "Chimie thérapeutique",
    "Chimie quantique",
    "Chimie industrielle",
    "Astrochimie",
    "Biochimie",
    "Géochimie",
  ],
  "Mathématiques": [
    "Géométrie",
    "Analyse",
    "Statistique et probabilités",
    "Algèbre",
    "Théorie des nombres",
    "Histoire des mathématiques",
    "Fondements logiques et ensemblistes des mathématiques",
    "Optimisation combinatoire",
  ],
  "Physique": [
    "Thermodynamique et physique statistique",
    "Physique atomique et subatomique",
    "Physique des ondes",
    "Optique géométrique",
    "Électromagnétisme et électricité",
    "Mécanique classique",
    "Mécanique quantique",
    "Relativité",
    "Astrophysique",
    "Biophysique",
    "Outils mathématiques et informatiques pour la physique",
    "Physique expérimentale",
    "Chimie physique",
    "Physique de la matière",
    "Histoire de la Physique",
  ],
  // TODO: add "Environnement" and "Géologie" once their departments are confirmed
};

async function main() {
  for (const [facultyName, departments] of Object.entries(DATA)) {
    let [fac] = await db.select().from(faculty).where(eq(faculty.name, facultyName));

    if (!fac) {
      await db.insert(faculty).values({ name: facultyName });
      [fac] = await db.select().from(faculty).where(eq(faculty.name, facultyName));
    }

    const existing = await db
      .select()
      .from(department)
      .where(eq(department.facultyId, fac.id));
    const existingNames = new Set(existing.map((d) => d.name));

    const toInsert = departments
      .filter((name) => !existingNames.has(name))
      .map((name) => ({
        name,
        facultyId: fac.id,
      }));

    if (toInsert.length) await db.insert(department).values(toInsert);
    console.log(`${facultyName}: ${toInsert.length} department(s) added`);
  }
  console.log("Done");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});