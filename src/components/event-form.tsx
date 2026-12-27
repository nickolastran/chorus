"use client";

import Form from "next/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CITY_COOKIE } from "@/lib/city-cookie";

const YEAR = 365 * 24 * 60 * 60;

/** Searches for shows, and remembers the city so the next visit starts there.
 *  Submitting it empty forgets the city again. */
export function EventForm({
  kind,
  artist,
  city,
}: {
  kind: string;
  artist: string;
  city: string;
}) {
  const remember = (e: React.FormEvent<HTMLFormElement>) => {
    const form = new FormData(e.currentTarget);
    const place = String(form.get("city")).trim();
    if (!place && String(form.get("q")).trim()) return;
    document.cookie = `${CITY_COOKIE}=${encodeURIComponent(place)}; path=/events; max-age=${place ? YEAR : 0}; samesite=lax`;
  };
  return (
    <Form
      // Fresh fields when the search in the address changes.
      key={`${artist}|${city}`}
      action="/events"
      role="search"
      aria-label="Events"
      onSubmit={remember}
      className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4"
    >
      <input type="hidden" name="type" value={kind} />
      <label className="font-semibold">
        City
        <Input
          name="city"
          defaultValue={city}
          maxLength={80}
          autoComplete="address-level2"
          className="mt-1 font-normal"
        />
      </label>
      <label className="font-semibold">
        Artist
        <Input
          name="q"
          defaultValue={artist}
          maxLength={80}
          className="mt-1 font-normal"
        />
      </label>
      <Button
        type="submit"
        variant="primary"
        className="col-span-full justify-self-start"
      >
        Find events
      </Button>
    </Form>
  );
}
