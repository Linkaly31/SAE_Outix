"use client"

import { useState } from "react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { Check, Lock, User, UserCog, Mail } from "lucide-react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectValue, SelectTrigger } from "@/components/ui/select"

const FIELDS = [
  { name: "lastName", label: "Nom de l'utilisateur", placeholder: "Saisir le nom de l'utilisateur", icon: User, type: "text" },
  { name: "firstName", label: "Prénom de l'utilisateur", placeholder: "Saisir le prénom de l'utilisateur", icon: User, type: "text" },
  { name: "username", label: "Identifiant", placeholder: "Saisir un identifiant", icon: User, type: "text" },
  { name: "password", label: "Mot de passe", placeholder: "Saisir un mot de passe", icon: Lock, type: "password" },
  { name: "email", label: "Adresse e-mail", placeholder: "Saisir une adresse e-mail", icon: Mail, type: "email" },
] as const

const formSchema = z.object({
  email: z.email({
    message: "Veuillez saisir une adresse e-mail valide (ex : nom@domaine.fr).",
  }),
})

type CreateAccountForm = {
  lastName: string
  firstName: string
  username: string
  password: string
  email: string
  role: string
}

const EMPTY_FORM: CreateAccountForm = {
  lastName: "",
  firstName: "",
  username: "",
  password: "",
  email: "",
  role: "",
}

type CreateAccountModalProps = {
  open: boolean
  onClose: () => void
  onSubmit: (data: CreateAccountForm) => Promise<void>
}

export function CreateAccountModal({ open, onClose, onSubmit }: CreateAccountModalProps) {
  const [createdAccount, setCreatedAccount] = useState<CreateAccountForm | null>(null)
  const [serverError, setServerError] = useState("")

  const { register, handleSubmit, watch, setValue, reset, formState: { isSubmitting }} = useForm<CreateAccountForm>({
    defaultValues: EMPTY_FORM,
  })

  const formValues = watch()

  const isValid = Object.values(formValues).every(
    (value) => typeof value === "string" && value.trim() !== ""
  )

  function handleClose() {
    onClose()
    reset(EMPTY_FORM)
    setCreatedAccount(null)
    setServerError("")
  }

  async function onFormSubmit(values: CreateAccountForm) {
    setServerError("")

    const emailValidation = formSchema.safeParse({
      email: values.email,
    })

    if (!emailValidation.success) {
      setServerError(emailValidation.error.issues[0].message)
      return
    }

    try {
      await onSubmit(values)
      setCreatedAccount(values)
    } catch (e) {
      setServerError(
        e instanceof Error
          ? e.message
          : "Une erreur est survenue. Veuillez réessayer."
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && handleClose()}>
      <DialogContent
        className="w-[95vw] max-w-2xl rounded-[24px] p-5 sm:max-w-xl sm:px-12 sm:py-8"
        showCloseButton={false}
      >
        {!createdAccount ? (
          <form
            onSubmit={handleSubmit(onFormSubmit)}
            noValidate
            className="flex flex-col gap-5"
          >
            <DialogTitle className="mb-5 text-center font-title text-2xl font-bold text-style-green sm:text-4xl">
              Création d'un compte
            </DialogTitle>

            {FIELDS.map(({ name, label, placeholder, icon: Icon, type }) => (
              <div key={name} className="flex flex-col gap-2">
                <Label htmlFor={name} className="font-body font-bold">
                  {label}
                </Label>

                <Input
                  id={name}
                  type={type}
                  icon={<Icon className="size-5 text-muted-foreground" />}
                  placeholder={placeholder}
                  {...register(name)}
                />
              </div>
            ))}

            <div className="flex flex-col gap-2">
              <Label className="font-body font-bold">
                Rôle du compte
              </Label>

              <div className="relative">
                <UserCog className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />

                <Select
                  value={watch("role")}
                  onValueChange={(role) => {
                    if (role !== null) {
                      setValue("role", role, { shouldDirty: true })
                    }
                  }}
                >
                  <SelectTrigger className="h-10 w-full pl-10 font-body text-sm font-normal text-black sm:text-base">
                    <SelectValue placeholder="Choisir un rôle pour le compte" />
                  </SelectTrigger>

                  <SelectContent align="start" sideOffset={4} alignItemWithTrigger={false} className="min-w-0 w-[calc(var(--anchor-width)-2.5rem)] translate-x-10">
                    <SelectItem value="Professeur" className="font-body text-sm sm:text-base">
                      Professeur
                    </SelectItem>
                    <SelectItem value="Visiteur" className="font-body text-sm sm:text-base">
                      Visiteur
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {serverError && (
              <p role="alert" className="text-center font-body text-sm font-bold text-[#D92D3F]">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={!isValid || isSubmitting}
            >
              Créer le compte
            </Button>
          </form>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center sm:gap-6">
            <div className="flex size-30 items-center justify-center rounded-full bg-style-green">
              <Check className="size-20 text-white" strokeWidth={3} />
            </div>

            <DialogTitle className="w-full font-title text-2xl font-bold sm:text-4xl">
              Compte créé
            </DialogTitle>

            <p className="font-body text-sm sm:text-base">
              Le compte de {createdAccount.firstName} {createdAccount.lastName} a bien été créé.
              <br/>
              Ses identifiants ont été envoyés à :
            </p>

            <div className="flex w-fit max-w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-[#BCD4F0] px-3 py-3 sm:px-5 sm:py-4">
              <Mail className="size-5 shrink-0 text-[#1060BC]" />
              <span className="break-all font-body text-sm text-[#1060BC] sm:text-base">
                {createdAccount.email}
              </span>
            </div>

            <Button
              variant="primary"
              onClick={handleClose}
              className="w-full text-sm sm:text-base"
            >
              Fermer
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}