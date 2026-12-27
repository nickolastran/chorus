"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhotoPicker } from "@/components/photo-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UsernameField } from "@/components/username-field";
import { toast } from "@/lib/toast";
import { useProfileSave } from "@/lib/use-profile-save";
import { Profile } from "@/types";

/** The step after creating an account: a face, a name and a username. */
export function WelcomeForm({
  profile,
  suggestedName,
  next,
}: {
  profile: Profile;
  suggestedName: string;
  next: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(suggestedName);
  const { setPhoto, pending, onSubmit, errorFor } = useProfileSave((values) => {
    toast(`Welcome to Chorus, ${name.trim() || values.get("username")}`, {
      label: "See your profile",
      href: `/u/${values.get("username")}`,
    });
    router.push(next);
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <PhotoPicker
        current={profile.avatar_url}
        name={name || profile.username}
        onPick={setPhoto}
        error={errorFor("photo")}
      />
      <div>
        <label htmlFor="display_name" className="mb-2 block font-semibold">
          Name
        </label>
        <Input
          id="display_name"
          name="display_name"
          maxLength={60}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errorFor("display_name"))}
          aria-describedby="display_name-note"
        />
        <p id="display_name-note" className="mt-2 text-sm text-quiet">
          {errorFor("display_name") ??
            "What people see beside your reviews. Your real name or any other."}
        </p>
      </div>
      <UsernameField current={profile.username} error={errorFor("username")} />
      {errorFor("form") && (
        <p role="alert" className="text-red">
          Your profile didn&apos;t save. {errorFor("form")}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" variant="primary" aria-disabled={pending}>
          {pending ? "Saving" : "Save and start"}
        </Button>
        <Button asChild variant="quiet">
          <Link href={next}>Skip for now</Link>
        </Button>
      </div>
    </form>
  );
}
