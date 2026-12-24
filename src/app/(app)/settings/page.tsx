import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile-form";
import { ThemeSwitch } from "@/components/theme-switch";
import { TopAlbumsEditor } from "@/components/top-albums-editor";
import { getTopAlbums } from "@/lib/queries";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Settings · Chorus" };

export default async function SettingsPage() {
  const { profile } = await getSession();
  if (!profile) redirect("/login");

  const top = await getTopAlbums(profile.id);

  return (
    <>
      <h1 className="type-page">Settings</h1>
      <Link
        href={`/u/${profile.username}`}
        className="mb-6 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        See your profile
      </Link>
      <Section id="profile" title="Profile">
        <ProfileForm profile={profile} />
      </Section>
      <Section
        id="top-5"
        title="Top 5"
        detail="The five albums at the top of your profile, in your order."
      >
        <TopAlbumsEditor initial={top} />
      </Section>
      <Section
        id="appearance"
        title="Appearance"
        detail="Saved on this device only."
      >
        <ThemeSwitch />
      </Section>
    </>
  );
}

function Section({
  id,
  title,
  detail,
  children,
}: {
  id: string;
  title: string;
  detail?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid grid-cols-1 gap-x-10 gap-y-5 border-t-[3px] border-ink pt-5 pb-14 lg:grid-cols-12"
    >
      <div className="lg:col-span-4">
        <h2 id={`${id}-title`} className="type-heading">
          {title}
        </h2>
        {detail && <p className="mt-2 max-w-xs text-quiet">{detail}</p>}
      </div>
      <div className="max-w-2xl lg:col-span-8">{children}</div>
    </section>
  );
}
