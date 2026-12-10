import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { endClientSession } from "@/lib/auth-client";

export async function POST() {
  await endClientSession();
  return NextResponse.json({ ok: true });
}
