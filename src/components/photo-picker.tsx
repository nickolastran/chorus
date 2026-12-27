"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { shrinkImage } from "@/lib/shrink-image";

/** undefined: left alone. null: taken away. Otherwise the new picture. */
export type Photo = Blob | null | undefined;

/** Choosing a profile picture. It shows at once and is sent with the form. */
export function PhotoPicker({
  current,
  name,
  onPick,
  error,
}: {
  current: string | null;
  name: string;
  onPick: (photo: Photo) => void;
  /** Why the last one didn't save. */
  error?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(current);
  const [unreadable, setUnreadable] = useState(false);

  // Previews hold the picture in memory until they are let go.
  useEffect(
    () => () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setUnreadable(false);
    try {
      const photo = await shrinkImage(file);
      setPreview(URL.createObjectURL(photo));
      onPick(photo);
    } catch {
      setUnreadable(true);
    }
  };

  const problem = unreadable
    ? "That file won't open as a picture. Try a JPG or PNG."
    : error;

  return (
    <div>
      <div className="flex items-center gap-5">
        <Avatar url={preview} name={name || "?"} size={96} />
        <div className="flex flex-wrap gap-x-2">
          <Button
            type="button"
            variant="outline"
            aria-describedby={problem ? "photo-error" : undefined}
            onClick={() => input.current?.click()}
          >
            {preview ? "Change photo" : "Add a photo"}
          </Button>
          {preview && (
            <Button
              type="button"
              variant="quiet"
              onClick={() => {
                setPreview(null);
                setUnreadable(false);
                onPick(null);
              }}
            >
              Remove
            </Button>
          )}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label="Photo file"
        hidden
        onChange={(e) => {
          choose(e.target.files?.[0]);
          // So the same file can be picked again.
          e.target.value = "";
        }}
      />
      {problem && (
        <p id="photo-error" role="alert" className="mt-2 text-red">
          {problem}
        </p>
      )}
    </div>
  );
}
