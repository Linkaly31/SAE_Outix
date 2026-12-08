import "dotenv/config";

import { db } from "../src/db";
import { faculty, department } from "../src/db/schema";
import { faculties } from "../src/lib/hierarchy";

async function main() {
  await db.transaction(async (tx) => {
    for (const f of faculties) {
      await tx
        .insert(faculty)
        .values({ id: f.id, name: f.name })
        .onDuplicateKeyUpdate({ set: { name: f.name } });

      for (const d of f.departments) {
        await tx
          .insert(department)
          .values({ id: d.id, name: d.name, facultyId: f.id })
          .onDuplicateKeyUpdate({ set: { name: d.name, facultyId: f.id } });
      }
    }
  });

  console.log("Faculties and departments added");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});