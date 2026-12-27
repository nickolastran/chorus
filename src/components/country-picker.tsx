"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fieldStyles } from "@/components/ui/input";
import { COUNTRIES } from "@/lib/countries";
import { cn } from "@/lib/utils";

/** Choosing a country goes there. Without JavaScript it is a form. */
export function CountryPicker({
  country,
  type,
}: {
  country: string;
  type: string;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  return (
    <form action="/charts">
      <input type="hidden" name="type" value={type} />
      <label htmlFor="country" className="mb-2 block font-semibold">
        Country
      </label>
      <div className="relative">
        <select
          // A new key puts the choice right after going back.
          key={country}
          id="country"
          name="country"
          defaultValue={country}
          onChange={(e) => {
            const to = e.target.value;
            startTransition(() =>
              router.push(`/charts?country=${to}&type=${type}`, {
                scroll: false,
              }),
            );
          }}
          className={cn(fieldStyles, "h-12 appearance-none pr-10")}
        >
          {COUNTRIES.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-3.5 right-3 h-5 w-5"
        />
      </div>
      <noscript>
        <Button type="submit" className="mt-3">
          Show chart
        </Button>
      </noscript>
    </form>
  );
}
