"use server"

import { headers } from "next/headers"
import { eq, and, ne } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/db" 
import { user } from "@/db/schema" 
import { auth } from "@/lib/auth/auth" 

const updateProfileSchema = z.object({
  firstName: z.string().min(2, "Le prénom est requis."),
  lastName: z.string().min(2, "Le nom est requis."),
  email: z.string().email("Adresse email invalide."),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>

export async function updateProfile(input: UpdateProfileInput) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    return { success: false, error: "Non authentifié." }
  }

  const parsed = updateProfileSchema.safeParse(input)
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Données invalides.",
    }
  }

  const { firstName, lastName, email } = parsed.data
  const normalizedEmail = email.trim().toLowerCase()

  try {
    const existingUser = await db.query.user.findFirst({
      where: and(
        eq(user.email, normalizedEmail),
        ne(user.id, session.user.id)
      ),
    })

    if (existingUser) {
      return { success: false, error: "Cette adresse e-mail est déjà utilisée." }
    }

    await db
      .update(user)
      .set({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`,
        email: normalizedEmail,
        ...(normalizedEmail !== session.user.email
          ? { emailVerified: false }
          : {}),
      })
      .where(eq(user.id, session.user.id))

    return { success: true }
  } catch (error) {
    console.error("Erreur lors de la mise à jour du profil :", error)
    return { success: false, error: "Une erreur serveur est survenue." }
  }
}