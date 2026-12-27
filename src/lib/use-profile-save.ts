"use client";

import { useState, useTransition } from "react";
import type { Photo } from "@/components/photo-picker";
import { updateProfile } from "@/lib/actions";

/** Sends a profile form with its picture. On failure, says which field was at
 *  fault and puts the cursor there. */
export function useProfileSave(onSaved: (values: FormData) => void) {
  const [photo, setPhoto] = useState<Photo>(undefined);
  const [problem, setProblem] = useState<{ field: string; error: string }>();
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const values = new FormData(form);
    if (photo) values.set("photo", photo, "photo");
    if (photo === null) values.set("photo", "none");
    setProblem(undefined);
    startTransition(async () => {
      const res = await updateProfile(values).catch(() => ({
        field: "form",
        error: "Chorus couldn't be reached.",
      }));
      if (!("error" in res)) {
        // Sent already, so the next save needn't send it again.
        setPhoto(undefined);
        return onSaved(values);
      }
      setProblem(res);
      const field = form.elements.namedItem(res.field);
      if (field instanceof HTMLElement) field.focus();
    });
  };

  const errorFor = (field: string) =>
    problem?.field === field ? problem.error : undefined;
  return { setPhoto, pending, onSubmit, errorFor };
}
