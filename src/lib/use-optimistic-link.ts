import { startTransition, useOptimistic } from "react";
import { useRouter } from "next/navigation";

/** For links that choose between views of one page: the choice shows at once,
 *  while the server is still rendering it. They stay ordinary links, so they
 *  open in new tabs and work without script. */
export function useOptimisticLink(current: string) {
  const router = useRouter();
  const [shown, show] = useOptimistic(current);
  const go = (event: { preventDefault(): void }, href: string) => {
    event.preventDefault();
    startTransition(() => {
      show(href);
      router.push(href, { scroll: false });
    });
  };
  return [shown, go] as const;
}
