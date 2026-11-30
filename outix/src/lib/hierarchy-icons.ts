import { BookOpen, Boxes, CircuitBoard, Computer, FileText, FlaskConical, Folder, Layers, RobotArm, Rocket, Sigma } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Icons of the hard-coded hierarchy, by slug (see hierarchy.ts)
export const facultyIcons: Record<string, LucideIcon> = {
  informatique: Computer,
  "sciences-de-l-ingenieur": Rocket,
  chimie: FlaskConical,
  mathematiques: Sigma,
};

export const departmentIcons: Record<string, LucideIcon> = {
  "electronique-et-automatique": CircuitBoard,
  "genie-mecanique": RobotArm,
};

// Icons of the levels stored in the database
export const themeIcon = Layers;
export const chapterIcon = BookOpen;
export const moduleIcon = Boxes;
export const courseIcon = FileText;

// Used when a faculty or department has no icon yet
export const defaultIcon = Folder;