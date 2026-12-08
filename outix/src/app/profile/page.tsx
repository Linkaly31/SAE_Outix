"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Header } from "@/components/headers/header";
import { NavInfo } from "@/components/nav-info/navInfo";
import { StackingContainer } from "@/components/ui/stackingContainer";
import { authClient } from "@/lib/auth/auth-client";
import { updateProfile } from "@/lib/profile";

const profileSchema = z.object({
  lastName: z.string().min(2, "Le nom est requis."),
  firstName: z.string().min(2, "Le prénom est requis."),
  email: z.string().email("Adresse email invalide."),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Mot de passe actuel requis."),
    newPassword: z
      .string()
      .min(6, "Le mot de passe doit contenir au moins 6 caractères."),
    confirmPassword: z.string().min(6, "Veuillez confirmer le mot de passe."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

const RoleLabels: Record<string, string> = {
  admin: "Administrateur",
  professor: "Professeur",
  visitor: "Visiteur",
};

export default function ProfilePage() {
  const { data: session, refetch } = authClient.useSession();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const sessionUser = session?.user as
    | (typeof session.user & {
        firstName?: string;
        lastName?: string;
        username?: string;
      })
    | undefined;

  const fullName = sessionUser?.name ?? "XXXXX XXXXX";
  const username = sessionUser?.username ?? "Donnée non disponible";
  const userRole =
    RoleLabels[sessionUser?.role ?? ""] ?? "Donnée non disponible";
  const email = sessionUser?.email ?? "";

  // Si firstName/lastName sont dans la session on les prend directement,
  // sinon on découpe fullName dans l'ordre "Prénom Nom" :
  const firstName =
    sessionUser?.firstName ??
    (sessionUser?.name ? (fullName.split(" ")[0] ?? "") : "");
  const lastName =
    sessionUser?.lastName ??
    (sessionUser?.name ? (fullName.split(" ").slice(1).join(" ") ?? "") : "");

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      lastName,
      firstName,
      email,
    },
  });

  // Synchronise le formulaire une fois la session chargée côté client
  useEffect(() => {
    if (session?.user) {
      resetProfile({
        lastName,
        firstName,
        email: session.user.email ?? "",
      });
    }
  }, [session?.user, lastName, firstName, resetProfile]);

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  async function onProfileSubmit(values: ProfileForm) {
    setIsUpdatingProfile(true);
    setProfileStatus(null);

    const result = await updateProfile(values);

    if (!result.success) {
      setProfileStatus({
        type: "error",
        message: result.error ?? "Impossible de mettre à jour le profil.",
      });
    } else {
      await refetch();
      setProfileStatus({
        type: "success",
        message: "Informations personnelles mises à jour.",
      });
    }

    setIsUpdatingProfile(false);
  }

  async function onPasswordSubmit(values: PasswordForm) {
    setIsUpdatingPassword(true);
    setPasswordStatus(null);

    const { error } = await authClient.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      revokeOtherSessions: true,
    });

    if (error) {
      setPasswordStatus({
        type: "error",
        message:
          error.code === "INVALID_PASSWORD"
            ? "Le mot de passe actuel est incorrect."
            : (error.message ?? "Erreur lors du changement de mot de passe."),
      });
    } else {
      resetPassword();
      setPasswordStatus({
        type: "success",
        message: "Mot de passe modifié avec succès.",
      });
    }

    setIsUpdatingPassword(false);
  }

  return (
    <main className="min-h-screen bg-[#F9F9F4]">
      <Header />

      <NavInfo
        breadcrumbItems={[
          { label: "Accueil", url: "/accueil" },
          { label: "Gérer mon profil", url: "/profile" },
        ]}
        title={fullName}
        subtitle={username}
      />

      <StackingContainer>
        <div className="mx-auto max-w-265 px-4 pb-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
            {/* Personal Information section */}
            <section className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-title text-2xl font-bold text-[#2A7A2E]">
                Informations personnelles
              </h2>

              <form
                onSubmit={handleProfileSubmit(onProfileSubmit)}
                className="mt-6 space-y-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="lastName"
                      className="font-body font-semibold text-gray-900"
                    >
                      Nom
                    </Label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="lastName"
                        className="pl-9 font-body"
                        {...registerProfile("lastName")}
                      />
                    </div>
                    {profileErrors.lastName && (
                      <p className="font-body text-xs text-red-500">
                        {profileErrors.lastName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="firstName"
                      className="font-body font-semibold text-gray-900"
                    >
                      Prénom
                    </Label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        id="firstName"
                        className="pl-9 font-body"
                        {...registerProfile("firstName")}
                      />
                    </div>
                    {profileErrors.firstName && (
                      <p className="font-body text-xs text-red-500">
                        {profileErrors.firstName.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="email"
                    className="font-body font-semibold text-gray-900"
                  >
                    E-mail
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-9 font-body"
                      {...registerProfile("email")}
                    />
                  </div>
                  {profileErrors.email && (
                    <p className="font-body text-xs text-red-500">
                      {profileErrors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="identifiant"
                        className="font-body font-semibold text-gray-900"
                      >
                        Identifiant
                      </Label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                        <Input
                          id="identifiant"
                          value={username}
                          disabled
                          className="cursor-not-allowed bg-gray-200/80 pl-9 font-body text-gray-700 disabled:opacity-100"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="role"
                        className="font-body font-semibold text-gray-900"
                      >
                        Rôle du compte
                      </Label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                        <Input
                          id="role"
                          value={userRole}
                          disabled
                          className="cursor-not-allowed bg-gray-200/80 pl-9 font-body text-gray-700 disabled:opacity-100"
                        />
                      </div>
                    </div>
                  </div>
                  <p className="font-body text-xs text-gray-700">
                    Non modifiable, contactez un administrateur.
                  </p>
                </div>

                {profileStatus && (
                  <p
                    className={`font-body text-sm ${
                      profileStatus.type === "success"
                        ? "text-[#2A7A2E]"
                        : "text-red-500"
                    }`}
                  >
                    {profileStatus.message}
                  </p>
                )}

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="w-full bg-[#2A7A2E] font-body font-semibold text-white hover:bg-[#226325]"
                  >
                    {isUpdatingProfile ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </div>
              </form>
            </section>

            {/* Password Section */}
            <section className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-title text-2xl font-bold text-[#2A7A2E]">
                Mot de passe
              </h2>
              <p className="mt-1 font-body text-sm text-gray-700">
                Choisissez un mot de passe solide.
              </p>

              <form
                onSubmit={handlePasswordSubmit(onPasswordSubmit)}
                className="mt-6 space-y-5"
              >
                <div className="space-y-1.5">
                  <Label
                    htmlFor="currentPassword"
                    className="font-body font-semibold text-gray-900"
                  >
                    Mot de passe actuel
                  </Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="currentPassword"
                      type={showCurrent ? "text" : "password"}
                      placeholder="Votre mot de passe actuel"
                      className="px-9 font-body"
                      {...registerPassword("currentPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                      aria-label="Afficher ou masquer le mot de passe actuel"
                    >
                      {showCurrent ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="font-body text-xs text-red-500">
                      {passwordErrors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="newPassword"
                    className="font-body font-semibold text-gray-900"
                  >
                    Nouveau mot de passe
                  </Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="newPassword"
                      type={showNew ? "text" : "password"}
                      placeholder="Votre nouveau mot de passe"
                      className="px-9 font-body"
                      {...registerPassword("newPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                      aria-label="Afficher ou masquer le nouveau mot de passe"
                    >
                      {showNew ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.newPassword && (
                    <p className="font-body text-xs text-red-500">
                      {passwordErrors.newPassword.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="confirmPassword"
                    className="font-body font-semibold text-gray-900"
                  >
                    Confirmer
                  </Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      placeholder="Confirmer le nouveau mot de passe"
                      className="px-9 font-body"
                      {...registerPassword("confirmPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                      aria-label="Afficher ou masquer la confirmation"
                    >
                      {showConfirm ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.confirmPassword && (
                    <p className="font-body text-xs text-red-500">
                      {passwordErrors.confirmPassword.message}
                    </p>
                  )}
                </div>

                {passwordStatus && (
                  <p
                    className={`font-body text-sm ${
                      passwordStatus.type === "success"
                        ? "text-[#2A7A2E]"
                        : "text-red-500"
                    }`}
                  >
                    {passwordStatus.message}
                  </p>
                )}

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="w-full bg-[#2A7A2E] font-body font-semibold text-white hover:bg-[#226325]"
                  >
                    {isUpdatingPassword
                      ? "Modification..."
                      : "Changer le mot de passe"}
                  </Button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </StackingContainer>
    </main>
  );
}
