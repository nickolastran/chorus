"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateProfile } from "@/lib/actions";
import { Profile } from "@/types";

type Problem = { field?: string | null; error: string };

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    setProblem(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateProfile(values).catch(() => ({
        field: null,
        error: "Chorus couldn't be reached.",
      }));
      if ("error" in res && res.error) {
        setProblem(res as Problem);
        const field = form.elements.namedItem(res.field ?? "");
        if (field instanceof HTMLElement) field.focus();
        return;
      }
      setSaved(true);
      router.refresh();
    });
  };

  const props = (name: string, hint?: boolean) => ({
    id: name,
    name,
    "aria-invalid": problem?.field === name,
    "aria-describedby":
      problem?.field === name
        ? `${name}-error`
        : hint
          ? `${name}-hint`
          : undefined,
  });
  const complaint = (name: string) =>
    problem?.field === name && (
      <p id={`${name}-error`} role="alert" className="mt-2 text-red">
        {problem.error}
      </p>
    );

  return (
    <form
      onSubmit={onSubmit}
      onChange={() => setSaved(false)}
      className="space-y-6"
    >
      <div>
        <Label htmlFor="username">Username</Label>
        <Input
          {...props("username", true)}
          required
          autoCapitalize="none"
          autoComplete="username"
          defaultValue={profile.username}
        />
        {complaint("username") || (
          <p id="username-hint" className="mt-2 text-sm text-quiet">
            Your page is /u/{profile.username}. Changing this breaks old links
            to it.
          </p>
        )}
      </div>
      <div>
        <Label htmlFor="display_name">Display name</Label>
        <Input
          {...props("display_name")}
          maxLength={60}
          autoComplete="name"
          defaultValue={profile.display_name ?? ""}
        />
        {complaint("display_name")}
      </div>
      <div>
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          {...props("bio", true)}
          maxLength={300}
          defaultValue={profile.bio ?? ""}
        />
        {complaint("bio") || (
          <p id="bio-hint" className="mt-2 text-sm text-quiet">
            Up to 300 characters.
          </p>
        )}
      </div>
      <div>
        <Label htmlFor="avatar_url">Picture address</Label>
        <Input
          {...props("avatar_url", true)}
          type="url"
          defaultValue={profile.avatar_url ?? ""}
        />
        <p id="avatar_url-hint" className="mt-2 text-sm text-quiet">
          A link to an image that is already online, starting with https://
        </p>
      </div>
      {problem && !problem.field && (
        <p role="alert" className="text-red">
          Your profile didn&apos;t save. {problem.error}
        </p>
      )}
      <div className="flex items-center gap-4">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Saving" : "Save profile"}
        </Button>
        <p role="status" className="font-semibold">
          {saved && "Profile saved"}
        </p>
      </div>
    </form>
  );
}

const Label = (props: React.ComponentProps<"label">) => (
  <label {...props} className="mb-2 block font-semibold" />
);
