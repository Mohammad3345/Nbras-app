import { NextResponse } from "next/server";
import { SESSION_COOKIE, getOrigin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const res = NextResponse.redirect(`${getOrigin(req)}/`, { status: 303 });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
