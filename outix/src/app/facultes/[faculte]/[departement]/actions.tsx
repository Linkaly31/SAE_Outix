"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { department, theme } from "@/db/schema";
import { auth } from "@/lib/auth/auth";
import { slugify } from "@/lib/slug";

export async function createTheme(
    departmentId: number,
    path: string,
    formData: FormData,
): Promise<{ error?: string }> {
    // Only professors and admins can create themes
    const session = await auth.api.getSession({ headers: await headers() });
    const role = session?.user.role;
    if (role !== "professor" && role !== "admin") {
        return { error: "Vous n'avez pas les droits pour créer un thème." };
    }

    const name = String(formData.get("name") ?? "").trim();
    if (name.length < 2) return { error: "Le nom doit contenir au moins 2 caractères." };
    if (name.length > 100) return { error: "Le nom est trop long (100 caractères maximum)." };

    const slug = slugify(name);
    if (!slug) return { error: "Ce nom n'est pas valide." };

    // The department must exist
    const [dept] = await db.select().from(department).where(eq(department.id, departmentId));
    if (!dept) return { error: "Département introuvable." };

    // Slug must be unique inside the department
    const [existing] = await db
        .select()
        .from(theme)
        .where(and(eq(theme.departmentId, departmentId), eq(theme.slug, slug)));
    if (existing) return { error: "Un thème avec ce nom existe déjà." };

    await db.insert(theme).values({ name, slug, departmentId });

    revalidatePath(path);
    return {};
}