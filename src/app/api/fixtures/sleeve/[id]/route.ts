import { FIXTURES } from "@/lib/fixtures/flag";

/** Sleeve art for fixture albums. Does not exist outside fixture mode. */
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (process.env.NODE_ENV === "production" || !FIXTURES)
    return new Response(null, { status: 404 });
  const { sleeveSvg } = await import("@/lib/fixtures/sleeves");
  const index = Number((await params).id);
  if (!Number.isInteger(index) || index < 0)
    return new Response(null, { status: 404 });
  return new Response(sleeveSvg(index), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" },
  });
}
