"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createTheme } from "./actions";

export function AddThemeForm({
  departmentId,
  departmentUrl,
}: {
  departmentId: number;
  departmentUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await createTheme(departmentId, departmentUrl, formData);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setError(null);
      setOpen(false);
    });
  }

  if (!open) {
    return (
      <Button
        variant="discreetDashed"
        size="lg"
        fullWidth
        className="mt-6"
        onClick={() => setOpen(true)}
      >
        + Ajouter un nouveau thème
      </Button>
    );
  }

  return (
    <form
      action={handleSubmit}
      className="mt-6 flex flex-col gap-3 rounded-xl bg-[#F9F9F4] p-4"
    >
      <label htmlFor="themeName" className="font-body text-sm md:text-base">
        Nom du thème
      </label>
      <Input
        id="themeName"
        name="name"
        maxLength={100}
        required
        autoFocus
        placeholder="Ex : Mécanique du point"
        className="font-body"
      />
      {error && <p className="text-xs font-body text-red-500">{error}</p>}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="discreet"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
        >
          Annuler
        </Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Création..." : "Créer le thème"}
        </Button>
      </div>
    </form>
  );
}