"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { Combobox } from "@/components/combobox";
import { suggestFrom } from "@/lib/suggest";

const load = suggestFrom("/api/search");

/** A plain GET form underneath, so it works before hydration and the query
 *  stays in the URL, which is what makes results shareable. */
export function SearchBox({
  label = "Search",
  placeholder = "Search",
  defaultValue,
  className,
}: {
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  className?: string;
}) {
  const router = useRouter();
  return (
    <Form
      action="/search"
      role="search"
      aria-label={label}
      className={className}
    >
      <Combobox
        name="q"
        label={label}
        placeholder={placeholder}
        defaultValue={defaultValue}
        load={load}
        onPick={(s) => s.href && router.push(s.href)}
      />
    </Form>
  );
}
