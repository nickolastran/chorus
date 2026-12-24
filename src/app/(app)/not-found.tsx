import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/status-page";

export default function NotFound() {
  return (
    <StatusPage
      title="We can't find that page"
      detail="It may have been deleted, or the link may be missing a piece."
    >
      <Button asChild>
        <Link href="/search">Search Chorus</Link>
      </Button>
    </StatusPage>
  );
}
