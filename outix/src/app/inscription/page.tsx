"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Lock, Mail, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth/auth-client"
import { authErrorMessage } from "@/lib/auth/auth-errors"

const FIELDS = [
  { name: "lastName", label: "Nom", placeholder: "Saisir votre nom", icon: User, type: "text" },
  { name: "firstName", label: "Prénom", placeholder: "Saisir votre prénom", icon: User, type: "text" },
  { name: "username", label: "Identifiant", placeholder: "Saisir un identifiant", icon: User, type: "text" },
  { name: "password", label: "Mot de passe", placeholder: "Saisir un mot de passe", icon: Lock, type: "password" },
  { name: "email", label: "Adresse e-mail", placeholder: "Saisir votre adresse e-mail", icon: Mail, type: "email" },
] as const

const formSchema = z.object({
  lastName: z.string().trim().min(1, { message: "Veuillez saisir votre nom." }),
  firstName: z.string().trim().min(1, { message: "Veuillez saisir votre prénom." }),
  username: z.string().trim().min(5, { message: "L'identifiant doit contenir au moins 5 caractères." }),
  password: z.string().min(8, { message: "Le mot de passe doit contenir au moins 8 caractères." }),
  email: z.email({ message: "Veuillez saisir une adresse e-mail valide (ex : nom@domaine.fr)." }),
})

type RegisterForm = z.infer<typeof formSchema>

export default function InscriptionPage() {
  const router = useRouter()
  const [serverError, setServerError] = useState("")

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>({
    resolver: zodResolver(formSchema),
  })

  async function onSubmit(values: RegisterForm) {
    setServerError("")

    const { error } = await authClient.signUp.email({
      name: `${values.firstName} ${values.lastName}`,
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username.toLowerCase(),
      email: values.email,
      password: values.password,
    })

    if (error) {
      setServerError(authErrorMessage(error))
      return
    }

    // Self-registered accounts always get the visitor role
    router.push("/accueil")
    router.refresh()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F9F4] px-4 py-10 sm:px-6">
      <div className="w-full max-w-md space-y-6 sm:space-y-8">
        <div className="space-y-3 text-center sm:space-y-4">
          <h1 className="font-title text-2xl font-bold text-style-green sm:text-3xl">
            Inscription
          </h1>
          <p className="font-body text-body tracking-wide">
            Créez votre compte pour accéder à votre espace pédagogique.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {FIELDS.map(({ name, label, placeholder, icon: Icon, type }) => (
            <div key={name} className="space-y-2">
              <Label htmlFor={name} className="font-body text-sm font-bold text-ui-label sm:text-base">
                {label}
              </Label>

              <Input
                id={name}
                type={type}
                icon={<Icon className="size-5 text-muted-foreground" />}
                placeholder={placeholder}
                {...register(name)}
              />

              {errors[name] && (
                <p className="mt-1 font-body text-xs font-bold text-[#D92D3F]">{errors[name].message}</p>
              )}
            </div>
          ))}

          {serverError && (
            <p role="alert" className="text-center font-body text-sm font-bold text-[#D92D3F]">
              {serverError}
            </p>
          )}

          <Button type="submit" variant="primary" radius="md" fullWidth disabled={isSubmitting} className="h-11">
            Créer mon compte
          </Button>

          <p className="text-center font-body text-body tracking-wide">
            <Link href="/connexion" className="text-style-green underline">
              Déjà un compte ? Connectez-vous !
            </Link>
          </p>
        </form>
      </div>
    </main>
  )
}