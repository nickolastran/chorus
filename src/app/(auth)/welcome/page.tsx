import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { WelcomeForm } from "@/components/welcome-form";
import { safeNext } from "@/lib/safe-next";
import { getSession } from "@/lib/session";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = { title: "Set up your profile · Chorus" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function WelcomePage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  const { profile } = await getSession();
  if (!profile) redirect("/login");

  // Google tells us their name. Offered, not saved, until they say so.
  const { data } = await (await createClient()).auth.getUser();
  const given = data.user?.user_metadata?.full_name;

  return (
    <AuthShell
      title="Set up your profile"
      detail="This is how other listeners see you. You can change any of it later in settings."
    >
      <WelcomeForm
        profile={profile}
        suggestedName={
          profile.display_name ?? (typeof given === "string" ? given : "")
        }
        next={next}
      />
    </AuthShell>
  );
}
