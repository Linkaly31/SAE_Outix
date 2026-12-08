// Hard-coded part of the hierarchy (faculties and departments).
// Single source of truth: used by the pages AND by scripts/seed-hierarchy.ts.
// Ids must never change once seeded (theme.departmentId points to them).

export type Department = {
  id: number;
  slug: string;
  name: string;
};

export type Faculty = {
  id: number;
  slug: string;
  name: string;
  description: string;
  departments: Department[];
};

export const faculties: Faculty[] = [
  {
    id: 1,
    slug: "informatique",
    name: "Informatique",
    description: "Programmation, BDD & réseau",
    departments: [],
  },
  {
    id: 2,
    slug: "sciences-de-l-ingenieur",
    name: "Sciences de l'Ingénieur",
    description: "Électronique, automatique & mécanique",
    departments: [
      { id: 1, slug: "electronique-et-automatique", name: "Électronique et automatique" },
      { id: 2, slug: "genie-mecanique", name: "Génie mécanique" },
    ],
  },
  {
    id: 3,
    slug: "chimie",
    name: "Chimie",
    description: "Chimie organique",
    departments: [],
  },
  {
    id: 4,
    slug: "mathematiques",
    name: "Mathématiques",
    description: "Algèbre, probabilités & statistiques",
    departments: [],
  },
];

export function getFaculty(slug: string) {
  return faculties.find((faculty) => faculty.slug === slug);
}

// Returns undefined if the faculty or the department does not exist,
// or if the department is not in this faculty (used for notFound())
export function getDepartment(facultySlug: string, departmentSlug: string) {
  const faculty = getFaculty(facultySlug);
  const department = faculty?.departments.find(
    (department) => department.slug === departmentSlug,
  );

  return faculty && department ? { faculty, department } : undefined;
}

// Finds a department (and its faculty) from its id in the database
export function getDepartmentById(departmentId: number) {
  for (const faculty of faculties) {
    const department = faculty.departments.find(
      (department) => department.id === departmentId,
    );

    if (department) return { faculty, department };
  }

  return undefined;
}