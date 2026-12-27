import { NextResponse } from "next/server";
import { getProfileByUsername } from "@/lib/queries";
import { USERNAME } from "@/lib/username";

/** Is this username free? Only a courtesy while typing: saving asks the
 *  database, which has the last word. Profiles are public, so is the answer. */
export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name") ?? "";
  if (!USERNAME.test(name)) return NextResponse.json({ free: false });
  return NextResponse.json({ free: !(await getProfileByUsername(name)) });
}
