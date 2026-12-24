"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Artwork } from "@/components/artwork";
import { fieldStyles } from "@/components/ui/input";
import { follow } from "@/lib/motion";
import { Suggestion } from "@/lib/suggest";
import { cn } from "@/lib/utils";

/** Long enough to skip the letters in the middle of a word. */
const PAUSE = 180;

/** A text field with suggestions under it. The arrow keys move through them,
 *  Enter picks, Escape closes, and focus never leaves the field. With nothing
 *  picked, Enter submits whatever form it is in. */
export function Combobox({
  label,
  placeholder,
  name,
  defaultValue = "",
  autoFocus,
  load,
  onPick,
  className,
}: {
  label: string;
  placeholder?: string;
  name?: string;
  defaultValue?: string;
  autoFocus?: boolean;
  load: (query: string, signal: AbortSignal) => Promise<Suggestion[]>;
  onPick: (picked: Suggestion) => void;
  className?: string;
}) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(defaultValue);
  const [found, setFound] = useState<Suggestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const waiting = useRef<{ timer?: number; request?: AbortController }>({});

  const stop = () => {
    clearTimeout(waiting.current.timer);
    waiting.current.request?.abort();
  };
  useEffect(() => stop, []);

  const type = (value: string) => {
    stop();
    setText(value);
    setActive(-1);
    setFailed(false);
    if (value.trim().length < 2) {
      setFound(null);
      return setOpen(false);
    }
    const request = new AbortController();
    waiting.current = {
      request,
      timer: window.setTimeout(async () => {
        try {
          setFound(await load(value.trim(), request.signal));
        } catch {
          if (request.signal.aborted) return;
          setFound([]);
          setFailed(true);
        }
        setOpen(true);
      }, PAUSE),
    };
  };

  const pick = (suggestion: Suggestion) => {
    stop();
    setOpen(false);
    setFound(null);
    setText("");
    onPick(suggestion);
  };

  const move = (to: number) => {
    setActive(to);
    list.current
      ?.querySelectorAll("[role=option]")
      [to]?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const count = found?.length ?? 0;
    if (e.key === "Escape" && open) {
      e.preventDefault();
      return setOpen(false);
    }
    if (e.key === "Enter") {
      if (open && found?.[active]) {
        e.preventDefault();
        return pick(found[active]);
      }
      stop();
      return setOpen(false);
    }
    if (!count || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    if (!open) return setOpen(true);
    // One stop past the end is the field itself, with nothing picked.
    const step = e.key === "ArrowDown" ? 1 : -1;
    move(((active + 1 + step + count + 1) % (count + 1)) - 1);
  };

  const groups = [...new Set(found?.map((s) => s.group))];

  return (
    <div
      className={cn("relative", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-quiet"
      />
      <input
        type="text"
        role="combobox"
        enterKeyHint="search"
        autoComplete="off"
        autoFocus={autoFocus}
        name={name}
        aria-label={label}
        placeholder={placeholder}
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-autocomplete="list"
        aria-activedescendant={
          open && active >= 0 ? `${id}-${active}` : undefined
        }
        value={text}
        onChange={(e) => type(e.target.value)}
        onFocus={() => found?.length && setOpen(true)}
        onKeyDown={onKeyDown}
        className={cn(fieldStyles, "h-11 pl-10")}
      />
      <p role="status" className="sr-only">
        {open &&
          found &&
          (found.length === 1 ? "1 suggestion" : `${found.length} suggestions`)}
      </p>
      {open && found && (
        <motion.div
          layoutScroll
          className="unroll absolute inset-x-0 top-full z-50 mt-1 max-h-[min(32rem,70dvh)] min-w-72 overflow-y-auto rounded-[4px] border-[1.5px] border-ink bg-surface"
        >
          {found.length === 0 ? (
            <p className="p-3">
              {failed
                ? "Suggestions didn't load. Check your connection and keep typing."
                : `Nothing matches “${text.trim()}”. Try fewer letters.`}
            </p>
          ) : (
            <div ref={list} role="listbox" id={`${id}-list`} aria-label={label}>
              {groups.map((group) => (
                <div
                  key={group}
                  role="group"
                  aria-label={group}
                  className="border-ink/20 py-1 not-first:border-t"
                >
                  {groups.length > 1 && (
                    <p aria-hidden className="px-3 pt-1 text-sm text-quiet">
                      {group}
                    </p>
                  )}
                  {found.map((s, i) =>
                    s.group !== group ? null : (
                      <div
                        key={s.id}
                        id={`${id}-${i}`}
                        role="option"
                        aria-selected={i === active}
                        // Keeps focus in the field while the click lands.
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => pick(s)}
                        onPointerMove={() => i !== active && setActive(i)}
                        className={cn(
                          "relative isolate flex min-h-12 cursor-pointer items-center gap-3 px-3 py-1",
                          i === active && "text-ground",
                        )}
                      >
                        {i === active && (
                          <motion.span
                            layoutId={`${id}-active`}
                            transition={follow}
                            className="absolute inset-0 -z-10 bg-ink"
                          />
                        )}
                        {s.image != null && (
                          <Artwork
                            src={s.image}
                            title={s.title}
                            alt=""
                            sizes="40px"
                            className="w-10 shrink-0 lg:rounded-[4px]"
                          />
                        )}
                        <span className="min-w-0 leading-tight">
                          <span className="block truncate font-semibold">
                            {s.title}
                          </span>
                          {s.detail && (
                            <span
                              className={cn(
                                "block truncate text-sm",
                                i !== active && "text-quiet",
                              )}
                            >
                              {s.detail}
                            </span>
                          )}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
