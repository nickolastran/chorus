"use client";

import { useRouter } from "next/navigation";
import { PhotoPicker } from "@/components/photo-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UsernameField } from "@/components/username-field";
import { toast } from "@/lib/toast";
import { useProfileSave } from "@/lib/use-profile-save";
import { Profile } from "@/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { setPhoto, pending, onSubmit, errorFor } = useProfileSave((values) => {
    toast("Profile saved", {
      label: "See your profile",
      href: `/u/${values.get("username")}`,
    });
    router.refresh();
  });

  const note = (field: string, hint?: string) => (
    <p
      id={`${field}-note`}
      role={errorFor(field) ? "alert" : undefined}
      className={`mt-2 text-sm ${errorFor(field) ? "text-red" : "text-quiet"}`}
    >
      {errorFor(field) ?? hint}
    </p>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <PhotoPicker
        current={profile.avatar_url}
        name={profile.display_name || profile.username}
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
          defaultValue={profile.display_name ?? ""}
          aria-invalid={Boolean(errorFor("display_name"))}
          aria-describedby="display_name-note"
        />
        {note("display_name")}
      </div>
      <UsernameField current={profile.username} error={errorFor("username")} />
      <div>
        <label htmlFor="bio" className="mb-2 block font-semibold">
          Bio
        </label>
        <Textarea
          id="bio"
          name="bio"
          maxLength={300}
          defaultValue={profile.bio ?? ""}
          aria-invalid={Boolean(errorFor("bio"))}
          aria-describedby="bio-note"
        />
        {note("bio", "Up to 300 characters.")}
      </div>
      {errorFor("form") && (
        <p role="alert" className="text-red">
          Your profile didn&apos;t save. {errorFor("form")}
        </p>
      )}
      <Button type="submit" variant="primary" aria-disabled={pending}>
        {pending ? "Saving" : "Save profile"}
      </Button>
    </form>
  );
}
