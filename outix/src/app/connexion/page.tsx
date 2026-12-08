"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Eye, EyeOff, User, Lock, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth/auth-client"
import { authErrorMessage } from "@/lib/auth/auth-errors"

const formSchema = z.object({
  identifier: z.string().min(3, { message: "L'identifiant doit contenir au moins 3 caractères." }),
  password: z.string().min(6, { message: "Le mot de passe doit contenir au moins 8 caractères." }),
})

type LoginForm = z.infer<typeof formSchema>

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState("")

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(formSchema),
  })

  async function onSubmit(values: LoginForm) {
    setServerError("")

    const { data, error } = await authClient.signIn.username({
      username: values.identifier.trim().toLowerCase(),
      password: values.password,
    })

    if (error) {
      setServerError(authErrorMessage(error))
      return
    }

    router.push(data.user.role === "admin" ? "/administration" : "/accueil")
    router.refresh()
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F9F4] md:flex-row">
      <aside className="flex flex-col justify-between gap-10 bg-style-green-deep px-6 py-6 sm:py-8 md:w-1/2 md:gap-8 md:px-10 md:py-10">
        <div className="flex items-center gap-6">
          {/* Add logo later */}
          <span className="font-title text-3xl font-bold text-style-cream">
            OUTIX
          </span>
        </div>

        {/* Promise block */}
        <div className="flex flex-1 items-center justify-center">
          <div className="max-w-lg space-y-4 text-left">
            <Badge color="#F9F9F4">Notre promesse</Badge>

            <h2 className="font-title text-2xl font-bold text-style-cream lg:text-3xl">
              Chaque élève avance à son rythme.
            </h2>

            <p className="font-body text-sm text-style-cream lg:text-base">
              Dans une même classe, personne n&apos;en est au même point. OUTIX aide les
              enseignants à repérer ce qui est acquis, ce qui ne l&apos;est pas et ce qu&apos;il
              faut revoir, sans multiplier les préparations.
            </p>

            <Link
              href="/informations"
              className="inline-flex items-center gap-2 font-body text-sm font-bold text-[#fe982b] underline underline-offset-4 hover:brightness-110 lg:text-base"
            >
              En savoir plus sur OUTIX
              <ArrowRight className="h-4 w-4 lg:h-5 lg:w-5" />
            </Link>
          </div>
        </div>

        <div className="space-y-2 sm:space-y-3">
          <h1 className="font-title text-2xl font-bold text-style-cream sm:text-3xl">
            L&apos;outil pédagogique pour les profs,
            <br/>
            par les profs
          </h1>
          <p className="font-body text-body font-normal text-style-cream">
            Cours, exercices et suivi de vos classes, au même endroit.
          </p>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 pb-4 pt-10 sm:px-6 sm:pb-6 sm:pt-12 md:w-1/2 md:p-6">
        <div className="w-full max-w-md space-y-6 sm:space-y-8">
          <div className="space-y-5 text-center sm:space-y-8 md:space-y-10">
            <h2 className="font-title text-2xl font-bold text-style-green sm:text-3xl">
              Connexion
            </h2>
            <p className="font-body text-body tracking-wide">
              Vos identifiants donnent accès à votre espace pédagogique.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 sm:space-y-6">
            {/* Identifier area */}
            <div className="space-y-2">
              <Label
                htmlFor="identifier"
                className="font-body text-sm font-bold text-ui-label sm:text-base"
              >
                Identifiant
              </Label>

              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ui-placeholder sm:h-5 sm:w-5" />

                <Input
                  id="identifier"
                  type="text"
                  placeholder="Votre identifiant"
                  className="pl-9 pr-3 text-gray-800 sm:pl-10"
                  {...register("identifier")}
                />
              </div>

              {errors.identifier && (
                <p className="mt-1 text-xs font-body font-bold text-[#D92D3F]">{errors.identifier.message}</p>
              )}
            </div>

            {/* Password Area */}
            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="font-body text-sm font-bold text-ui-label sm:text-base"
                >
                  Mot de passe
                </Label>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ui-placeholder sm:h-5 sm:w-5" />

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Votre mot de passe"
                    className="pl-9 pr-10 text-gray-800 sm:pl-10"
                    {...register("password")}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-ui-placeholder hover:brightness-90"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" /> : <Eye className="h-4 w-4 sm:h-5 sm:w-5" />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1 text-xs font-body font-bold text-[#D92D3F]">{errors.password.message}</p>
                )}
              </div>

              <div className="text-right">
                <a
                  href="#"
                  className="font-body text-sm text-style-green underline sm:text-base"
                >
                  Mot de passe oublié ?
                </a>
              </div>
            </div>

            {/* Send button and text */}
            <div className="space-y-3 pt-1 sm:space-y-4 sm:pt-2">
              {serverError && (
                <p role="alert" className="text-center font-body text-sm font-bold text-[#D92D3F]">
                  {serverError}
                </p>
              )}

              <Button type="submit" variant="primary" radius="md" fullWidth disabled={isSubmitting} className="h-11 gap-2">
                Se connecter
                <ArrowRight className="h-6 w-6 stroke-[3]" />
              </Button>

              <p className="mt-2 text-center font-body text-body tracking-wide">
                <Link href="/inscription" className="text-style-green underline">
                  Pas de compte ? Inscrivez-vous !
                </Link>
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}