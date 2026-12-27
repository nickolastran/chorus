"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDay, today } from "@/lib/dates";
import { USERNAME, USERNAME_RULE } from "@/lib/username";
import { Profile } from "@/types";
import { createClient } from "@/utils/supabase/server";

/** Every mutation below is reachable from the browser, so nothing here trusts
 *  its input: the caller is re-derived from the session and the payload is
 *  re-validated even though the UI also constrains it. */
async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

const str = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};

// ----------------------------------------------------------------- entries

export async function saveEntry(formData: FormData) {
  const { supabase, user } = await requireUser();

  const album_id = str(formData, "album_id");
  if (!album_id) return { error: "Missing album." };

  const rawRating = str(formData, "rating");
  let rating: number | null = null;
  if (rawRating) {
    const parsed = Number(rawRating);
    // Half stars only, 0.5 through 5.
    if (
      !Number.isFinite(parsed) ||
      parsed < 0.5 ||
      parsed > 5 ||
      parsed * 2 !== Math.floor(parsed * 2)
    ) {
      return { error: "Rating must be between 0.5 and 5 stars." };
    }
    rating = parsed;
  }

  const body = str(formData, "body");
  if (body.length > 5000) return { error: "Review is too long (max 5000)." };

  const listened_on = str(formData, "listened_on");
  if (listened_on && !isDay(listened_on)) {
    return { error: "That date doesn't exist." };
  }

  const { error } = await supabase.from("entries").upsert(
    {
      user_id: user.id,
      album_id,
      album_name: str(formData, "album_name"),
      artist_name: str(formData, "artist_name"),
      artist_id: str(formData, "artist_id") || null,
      image_url: str(formData, "image_url") || null,
      release_date: str(formData, "release_date") || null,
      rating,
      body: body || null,
      listened_on: listened_on || today(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,album_id" },
  );

  if (error) return { error: error.message };

  revalidatePath(`/albums/${album_id}`);
  revalidatePath("/feed");
  return { ok: true };
}

export async function deleteEntry(entryId: string, albumId: string) {
  const { supabase, user } = await requireUser();
  // The user_id filter is belt-and-braces; RLS already scopes this.
  const { error } = await supabase
    .from("entries")
    .delete()
    .eq("id", entryId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath(`/albums/${albumId}`);
  revalidatePath("/feed");
  return { ok: true };
}

// ------------------------------------------------------------------ social

export async function toggleLike(entryId: string) {
  const { supabase, user } = await requireUser();

  const { data: existing } = await supabase
    .from("likes")
    .select("entry_id")
    .eq("entry_id", entryId)
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = existing
    ? await supabase
        .from("likes")
        .delete()
        .eq("entry_id", entryId)
        .eq("user_id", user.id)
    : await supabase
        .from("likes")
        .insert({ entry_id: entryId, user_id: user.id });
  if (error) return { error: error.message };

  revalidatePath(`/reviews/${entryId}`);
  revalidatePath("/feed");
  return { liked: !existing };
}

export async function addComment(entryId: string, formData: FormData) {
  const { supabase, user } = await requireUser();

  const body = str(formData, "body");
  if (!body) return { error: "Comment can't be empty." };
  if (body.length > 2000) return { error: "Comment is too long (max 2000)." };

  const { error } = await supabase
    .from("comments")
    .insert({ entry_id: entryId, user_id: user.id, body });

  if (error) return { error: error.message };
  revalidatePath(`/reviews/${entryId}`);
  return { ok: true };
}

export async function deleteComment(commentId: string, entryId: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath(`/reviews/${entryId}`);
  return { ok: true };
}

export async function toggleFollow(targetId: string) {
  const { supabase, user } = await requireUser();
  if (targetId === user.id) return { error: "You can't follow yourself." };

  const { data: existing } = await supabase
    .from("follows")
    .select("follower_id")
    .eq("follower_id", user.id)
    .eq("following_id", targetId)
    .maybeSingle();

  const { error } = existing
    ? await supabase
        .from("follows")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", targetId)
    : await supabase
        .from("follows")
        .insert({ follower_id: user.id, following_id: targetId });
  if (error) return { error: error.message };

  revalidatePath("/feed");
  return { following: !existing };
}

// ----------------------------------------------------------------- profile

/** Accepts what the browser sends after shrinking: small, and one of these. */
const PHOTO_TYPES = ["image/webp", "image/png", "image/jpeg"];
const PHOTO_LIMIT = 1024 * 1024;

/** `photo` is a new picture, or "none" to take it away. A field that isn't in
 *  the form keeps its value, so a shorter form can't wipe what it leaves out. */
export async function updateProfile(
  formData: FormData,
): Promise<{ ok: true } | { field: string; error: string }> {
  const { supabase, user } = await requireUser();

  const username = str(formData, "username").toLowerCase();
  if (!USERNAME.test(username)) {
    return { field: "username", error: USERNAME_RULE };
  }

  const display_name = str(formData, "display_name");
  if (display_name.length > 60) {
    return { field: "display_name", error: "Keep it to 60 characters." };
  }

  const bio = str(formData, "bio");
  if (bio.length > 300) {
    return { field: "bio", error: "Keep it to 300 characters." };
  }

  const photo = formData.get("photo");
  const changes: Partial<Profile> = {
    username,
    display_name: display_name || null,
  };
  if (formData.has("bio")) changes.bio = bio || null;
  if (photo === "none") changes.avatar_url = null;

  const save = async () => {
    const { error } = await supabase
      .from("profiles")
      .update(changes)
      .eq("id", user.id);
    if (!error) return null;
    return error.code === "23505"
      ? { field: "username", error: "Someone already has that username." }
      : { field: "form", error: error.message };
  };

  // The words first: a taken username shouldn't cost them an upload.
  const refused = await save();
  if (refused) return refused;

  const files = supabase.storage.from("avatars");
  const path = `${user.id}/avatar`;
  if (photo === "none") {
    // The profile has let go of it already, so a failure here shows nowhere.
    await files.remove([path]);
  } else if (photo instanceof File) {
    const failed = {
      field: "photo",
      error:
        "Your photo didn't upload, but the rest is saved. Try again, or carry on without it.",
    };
    if (!PHOTO_TYPES.includes(photo.type) || photo.size > PHOTO_LIMIT)
      return failed;
    const { error } = await files.upload(path, photo, {
      upsert: true,
      contentType: photo.type,
    });
    if (error) {
      console.error(`Photo upload failed: ${error.message}`);
      return failed;
    }
    // Same address every time, so a new query makes browsers fetch it again.
    const { publicUrl } = files.getPublicUrl(path).data;
    changes.avatar_url = `${publicUrl}?v=${Date.now()}`;
    if (await save()) return failed;
  }

  revalidatePath("/settings");
  revalidatePath(`/u/${username}`);
  return { ok: true };
}

export async function setTopAlbum(position: number, formData: FormData) {
  const { supabase, user } = await requireUser();
  if (!Number.isInteger(position) || position < 1 || position > 5) {
    return { error: "Position must be 1-5." };
  }

  const album_id = str(formData, "album_id");
  if (!album_id) return { error: "Pick an album." };

  const { error } = await supabase.from("top_albums").upsert(
    {
      user_id: user.id,
      position,
      album_id,
      album_name: str(formData, "album_name"),
      artist_name: str(formData, "artist_name"),
      image_url: str(formData, "image_url") || null,
    },
    { onConflict: "user_id,position" },
  );

  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { ok: true };
}

export async function removeTopAlbum(position: number) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("top_albums")
    .delete()
    .eq("user_id", user.id)
    .eq("position", position);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { ok: true };
}

// ------------------------------------------------------------------ session

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
