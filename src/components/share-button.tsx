"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

/** Copies the canonical URL of whatever page it sits on. The clipboard API
 *  needs a secure context, so it falls back to selecting a temporary input
 *  when the page is served over plain http. */
export function ShareButton() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const field = document.createElement("input");
      field.value = url;
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const Icon = copied ? Check : Link2;
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 items-center gap-2 underline-offset-4 transition-transform duration-150 hover:underline active:translate-y-0.5"
    >
      <Icon className="h-5 w-5" aria-hidden />
      <span role="status">{copied ? "Link copied" : "Copy link"}</span>
    </button>
  );
}
